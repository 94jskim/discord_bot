const { spawn } = require('child_process');
const { SlashCommandBuilder } = require('discord.js');
const SessionManager = require('../SessionManager');

class QCLIModule {
  constructor(config = {}) {
    this.name = 'qcli';
    this.config = config.qcli || {};
    this.security = config.security || {};
    const sessionConfig = this.config.session || { enabled: false };
    this.sessionManager = new SessionManager(sessionConfig);
    
    this.slashCommands = [
      new SlashCommandBuilder()
        .setName('chat')
        .setDescription('Ask Amazon Q a question')
        .addStringOption(option =>
          option.setName('question')
            .setDescription('Your question for Amazon Q')
            .setRequired(true)
        ),
      new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Clear your chat session')
    ];
  }

  async handleSlashCommand(interaction) {
    if (interaction.commandName === 'chat') {
      await this.handleChatCommand(interaction);
      return true;
    }
    if (interaction.commandName === 'clear') {
      await this.handleClearCommand(interaction);
      return true;
    }
    return false;
  }

  async handleChatCommand(interaction) {
    const question = interaction.options.getString('question');
    const userId = interaction.user.id;
    
    if (this.isRestricted(question)) {
      return interaction.reply({ content: '❌ AWS infrastructure commands are restricted.', ephemeral: true });
    }

    await interaction.reply('🤔 Thinking...');
    
    try {
      const response = await this.executeQCLI(question, interaction, userId);
      this.sessionManager.addMessage(userId, question, response);
    } catch (error) {
      console.error('Q CLI execution error:', error);
      await interaction.editReply('❌ Error executing Q CLI command.');
    }
  }

  async handleClearCommand(interaction) {
    const userId = interaction.user.id;
    this.sessionManager.clearSession(userId);
    await interaction.reply({ content: '✅ 대화 세션이 초기화되었습니다.', ephemeral: true });
  }

  isRestricted(query) {
    const lowerQuery = query.toLowerCase();
    const restrictedKeywords = this.config.restricted_keywords || [];
    return restrictedKeywords.some(keyword => 
      lowerQuery.includes(keyword)
    );
  }

  removeAnsiColors(text) {
    // Remove ANSI escape sequences
    return text.replace(/\x1b\[[0-9;]*m/g, '');
  }

  formatForDiscord(text) {
    // Remove ANSI colors first
    let formatted = this.removeAnsiColors(text);
    
    // Clean up the text
    formatted = formatted
      .replace(/\r\n/g, '\n')  // Normalize line endings
      .replace(/\r/g, '\n')    // Convert remaining \r to \n
      .replace(/\n{3,}/g, '\n\n')  // Limit consecutive newlines to 2
      .replace(/[ \t]+$/gm, '') // Remove trailing spaces from each line
      .trim();
    
    // Merge lines that don't end with sentence-ending punctuation
    const lines = formatted.split('\n');
    const processedLines = [];
    let currentLine = '';
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (line === '') {
        // Empty line - finish current line and add empty line
        if (currentLine) {
          processedLines.push(currentLine);
          currentLine = '';
        }
        processedLines.push('');
      } else if (line.match(/[.!?:]$/)) {
        // Line ends with sentence-ending punctuation
        if (currentLine) {
          // Remove space before connecting if the line starts with certain characters
          currentLine += line.replace(/^\s+/, '');
        } else {
          currentLine = line;
        }
        processedLines.push(currentLine);
        currentLine = '';
      } else {
        // Line doesn't end with punctuation - continue sentence
        if (currentLine) {
          // Remove space before connecting
          currentLine += line.replace(/^\s+/, '');
        } else {
          currentLine = line;
        }
      }
    }
    
    // Add any remaining line
    if (currentLine) {
      processedLines.push(currentLine);
    }
    
    // Add quote marks to all lines except the first non-empty line
    const result = [];
    let firstLineAdded = false;
    
    for (const line of processedLines) {
      if (line === '') {
        result.push('');
      } else if (!firstLineAdded) {
        result.push(line);
        firstLineAdded = true;
      } else {
        result.push(`> ${line}`);
      }
    }
    
    return result.join('\n');
  }

  async executeQCLI(query, interaction, userId) {
    return new Promise((resolve, reject) => {
      // Prepare environment with Q CLI credentials
      const env = { 
        ...process.env,
        // Force non-interactive mode
        CI: 'true',
        TERM: 'dumb'
      };
      
      // Handle authentication based on config
      const authMethod = this.config.auth?.method || process.env.Q_CLI_AUTH_METHOD || 'env';
      
      if (authMethod === 'builder_id') {
        // Use AWS Builder ID authentication
        if (process.env.AWS_BUILDER_ID_TOKEN) {
          // Set Builder ID token in Q CLI config directory
          const fs = require('fs');
          const path = require('path');
          const tokenPath = this.config.auth?.builder_id?.token_file || '/app/.q/builder_id_token';
          try {
            fs.mkdirSync(path.dirname(tokenPath), { recursive: true });
            fs.writeFileSync(tokenPath, process.env.AWS_BUILDER_ID_TOKEN);
            env.Q_CLI_TOKEN_FILE = tokenPath;
          } catch (error) {
            console.error('Failed to write Builder ID token:', error);
          }
        }
        // Remove AWS credentials for Builder ID auth
        delete env.AWS_ACCESS_KEY_ID;
        delete env.AWS_SECRET_ACCESS_KEY;
        delete env.AWS_SESSION_TOKEN;
      } else if (this.config.auth?.use_env_credentials) {
        // Keep AWS credentials from environment
        if (this.config.auth.profile) {
          env.AWS_PROFILE = this.config.auth.profile;
        }
      } else if (this.security.remove_aws_credentials) {
        delete env.AWS_ACCESS_KEY_ID;
        delete env.AWS_SECRET_ACCESS_KEY;
        delete env.AWS_SESSION_TOKEN;
        delete env.AWS_PROFILE;
      }

      // Add context and session history
      const sessionContext = this.sessionManager.getContext(userId);
      const baseContext = this.config.context || '';
      const contextQuery = baseContext + 
        (sessionContext ? `\n\n대화 기록:\n${sessionContext}` : '') +
        `\n\n현재 질문: ${query}`;

      // Use echo to pipe the query to q chat for non-interactive execution
      const qProcess = spawn('bash', ['-c', `echo "${contextQuery.replace(/"/g, '\\"')}" | q chat --no-interactive`], { env, cwd: '/app' });
      let output = '';

      qProcess.stdout.on('data', async (data) => {
        output += data.toString();
      });

      qProcess.stderr.on('data', (data) => {
        const stderr = data.toString();
        // Filter out spinner and interactive prompts
        if (!stderr.includes('Thinking...') && !stderr.includes('⠋') && stderr.trim()) {
          console.error('Q CLI stderr:', stderr);
        }
      });

      qProcess.on('close', async (code) => {
        const formatted = this.formatForDiscord(output);
        const finalOutput = formatted.slice(0, this.config.max_response_length);
        
        // Add user question at the top
        const responseWithQuestion = `**질문:** ${query}\n\n${finalOutput}`;
        
        await interaction.editReply(responseWithQuestion || '❌ No response from Q CLI');
        resolve(finalOutput);
      });

      qProcess.on('error', (error) => {
        reject(error);
      });
    });
  }
}

module.exports = QCLIModule;

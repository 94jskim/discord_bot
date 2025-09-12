const { Client, GatewayIntentBits, REST, Routes } = require('discord.js');
const YAML = require('yaml');
const fs = require('fs');
const path = require('path');

class DiscordBot {
  constructor() {
    this.config = this.loadConfig();
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
      ]
    });
    this.modules = new Map();
    this.commands = [];
    this.loadModules();
    this.setupEventHandlers();
  }

  loadConfig() {
    const configPath = path.join(__dirname, '../config.yaml');
    const configFile = fs.readFileSync(configPath, 'utf8');
    return YAML.parse(configFile);
  }

  loadModules() {
    const modulesDir = path.join(__dirname, 'modules');
    const moduleFiles = fs.readdirSync(modulesDir).filter(file => file.endsWith('.js'));
    
    for (const file of moduleFiles) {
      const ModuleClass = require(path.join(modulesDir, file));
      const module = new ModuleClass(this.config);
      this.modules.set(module.name, module);
      
      // Collect slash commands from modules
      if (module.slashCommands) {
        const commandData = module.slashCommands.map(cmd => cmd.toJSON());
        this.commands.push(...commandData);
        console.log(`Added ${commandData.length} slash commands from ${module.name}`);
      }
      
      console.log(`Loaded module: ${module.name}`);
    }
    console.log(`Total commands to register: ${this.commands.length}`);
  }

  async registerSlashCommands() {
    const rest = new REST().setToken(this.config.bot.token);
    
    try {
      console.log('Registering slash commands...');
      await rest.put(
        Routes.applicationCommands(this.client.user.id),
        { body: this.commands }
      );
      console.log('Slash commands registered successfully');
    } catch (error) {
      console.error('Error registering slash commands:', error);
    }
  }

  setupEventHandlers() {
    this.client.on('ready', async () => {
      console.log(`Bot logged in as ${this.client.user.tag}`);
      await this.registerSlashCommands();
    });

    this.client.on('interactionCreate', async (interaction) => {
      console.log(`Received interaction: ${interaction.type}, command: ${interaction.commandName}`);
      
      if (!interaction.isChatInputCommand()) return;

      // Security checks
      if (!this.isAuthorized(interaction)) {
        return interaction.reply({ content: '❌ You are not authorized to use this bot.', ephemeral: true });
      }

      console.log(`Processing command: ${interaction.commandName}`);

      // Find and execute module command
      for (const [name, module] of this.modules) {
        if (module.handleSlashCommand) {
          try {
            const handled = await module.handleSlashCommand(interaction);
            if (handled) {
              console.log(`Command handled by module: ${name}`);
              return;
            }
          } catch (error) {
            console.error(`Error executing ${interaction.commandName}:`, error);
            if (!interaction.replied) {
              await interaction.reply({ content: '❌ An error occurred while processing your command.', ephemeral: true });
            }
          }
        }
      }
      
      console.log(`No module handled command: ${interaction.commandName}`);
      if (!interaction.replied) {
        await interaction.reply({ content: `❌ Unknown command: ${interaction.commandName}`, ephemeral: true });
      }
    });
  }

  isAuthorized(interaction) {
    const { allowed_channels, allowed_users } = this.config.security;
    
    if (allowed_channels.length > 0 && !allowed_channels.includes(interaction.channel.id)) {
      return false;
    }
    
    if (allowed_users.length > 0 && !allowed_users.includes(interaction.user.id)) {
      return false;
    }
    
    return true;
  }

  start() {
    this.client.login(this.config.bot.token);
  }
}

const bot = new DiscordBot();
bot.start();

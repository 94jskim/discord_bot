# Discord Q Bot

Amazon Q CLI와 통합된 Discord 봇으로 모듈형 아키텍처를 제공합니다.

**기반 OS**: Rocky Linux 9.6 (Blue Onyx)  
**Q CLI 버전**: 1.15.0  
**Node.js 버전**: 18.x

## 🚀 빠른 시작

### 1. 저장소 클론
```bash
git clone <repository-url>
cd discord_bot
```

### 2. 환경 설정
```bash
# 환경변수 파일 생성
cp config/.env.example config/.env
cp config/config.yaml.example config/config.yaml

# config/.env와 config/config.yaml 파일을 편집하여 봇 토큰 설정
```

### 3. Docker로 실행 (권장)
```bash
# 자동 설정 및 실행
bash test/setup-rocky.sh

# 또는 수동 실행
cd docker
docker compose up -d
```

### 4. 로컬 실행
```bash
npm install
npm start
```

## 📋 사전 요구사항

1. **Discord 봇 생성**
   - [Discord Developer Portal](https://discord.com/developers/applications)에서 봇 생성
   - 봇 토큰을 `config/config.yaml`에 설정
   - 서버에 봇 초대 (슬래시 명령어 권한 필요)

2. **Amazon Q CLI 인증**
   - AWS Builder ID 또는 AWS 자격증명 필요
   - 컨테이너 실행 후 로그인: `docker exec -it discord-q-bot bash` → `q login --license free`

## 🎯 주요 기능

### Discord 슬래시 명령어
- `/chat <질문>` - Amazon Q에게 질문하기
- `/clear` - 대화 세션 초기화

### 핵심 특징
- ✅ Amazon Q CLI 1.15.0 완전 통합
- ✅ 사용자별 대화 세션 관리
- ✅ 보안 설정 (채널/사용자 제한)
- ✅ 모듈형 아키텍처로 확장 가능
- ✅ Docker 기반 배포
- ✅ 자동 재시작 및 헬스체크

## ⚙️ 설정

### config/config.yaml
```yaml
bot:
  token: "YOUR_DISCORD_BOT_TOKEN"
  
qcli:
  max_response_length: 1900
  context: "한국어로 답변해주세요."
  
security:
  allowed_channels: []  # 빈 배열 = 모든 채널 허용
  allowed_users: []     # 빈 배열 = 모든 사용자 허용
```

### config/.env
```bash
Q_CLI_AUTH_METHOD=builder_id  # 또는 env
DISCORD_BOT_TOKEN=your_bot_token_here
```

## 🔧 문제 해결

### Q CLI 오류 시
```bash
# 재빌드 및 검증
bash test/rebuild-and-test.sh

# 수동 검증
bash test/verify-qcli.sh
```

### 로그 확인
```bash
# 컨테이너 로그 확인
docker logs discord-q-bot

# 실시간 로그 모니터링
docker logs -f discord-q-bot
```

## 📁 프로젝트 구조

```
discord_bot/
├── config/              # 설정 파일들
│   ├── .env            # 환경변수 (민감정보)
│   ├── .env.example    # 환경변수 예시
│   ├── config.yaml     # 봇 설정 (민감정보)
│   └── config.yaml.example # 봇 설정 예시
├── docker/             # Docker 관련 파일들
│   ├── Dockerfile      # 컨테이너 이미지 정의
│   └── docker-compose.yml # 서비스 구성
├── src/                # 소스 코드
│   ├── modules/        # 기능 모듈들
│   ├── bot.js         # 메인 봇 로직
│   └── SessionManager.js # 세션 관리
├── test/               # 테스트 및 설정 스크립트
└── README.md          # 이 파일
```

## 🔌 모듈 추가하기

새로운 기능을 추가하려면 `src/modules/` 폴더에 모듈을 생성하세요:

```javascript
class ExampleModule {
  constructor(config) {
    this.name = 'example';
    this.slashCommands = [
      new SlashCommandBuilder()
        .setName('hello')
        .setDescription('인사하기')
    ];
  }
  
  async handleSlashCommand(interaction) {
    if (interaction.commandName === 'hello') {
      await interaction.reply('안녕하세요!');
      return true;
    }
    return false;
  }
}

module.exports = ExampleModule;
```

## 🛠️ 개발 환경

### 테스트 실행
```bash
# Q CLI 기능 테스트
bash test/test-q-chat.sh

# 전체 검증
bash test/verify-qcli.sh
```

### 개발 모드 실행
```bash
# 로그 출력하며 실행
cd docker
docker compose up
```

## 📝 라이선스

MIT License

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 지원

문제가 발생하면 GitHub Issues를 통해 문의해주세요.
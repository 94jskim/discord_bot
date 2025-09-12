# 🐳 Docker 실행 가이드

Discord Q Bot을 Docker로 실행하는 방법을 안내합니다.

## 🚀 빠른 실행

### 기본 실행
```bash
cd docker
docker compose up -d
```

### 개발 모드 (로그 출력)
```bash
cd docker
docker compose up
```

## 📋 사전 준비

### 1. 설정 파일 준비
```bash
# 프로젝트 루트에서 실행
cp config/.env.example config/.env
cp config/config.yaml.example config/config.yaml

# config/.env와 config/config.yaml 편집
```

### 2. Discord 봇 토큰 설정
`config/config.yaml`에서 봇 토큰을 설정하세요:
```yaml
bot:
  token: "YOUR_DISCORD_BOT_TOKEN"
```

## 🔐 Q CLI 인증 설정

### 방법 1: AWS Builder ID 사용 (권장)

1. **config/.env 설정**:
```bash
Q_CLI_AUTH_METHOD=builder_id
```

2. **컨테이너에서 로그인**:
```bash
# 컨테이너 접속
docker exec -it discord-q-bot bash

# Q CLI 로그인
q login --license free
```

### 방법 2: AWS 자격증명 사용

1. **config/.env 설정**:
```bash
Q_CLI_AUTH_METHOD=env
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_DEFAULT_REGION=us-east-1
```

## 🛠️ Docker 명령어

### 빌드 및 실행
```bash
cd docker

# 빌드만
docker compose build

# 빌드 후 실행
docker compose up --build -d

# 재빌드 (캐시 무시)
docker compose build --no-cache
```

### 관리 명령어
```bash
# 컨테이너 상태 확인
docker compose ps

# 로그 확인
docker compose logs -f

# 컨테이너 중지
docker compose down

# 컨테이너 재시작
docker compose restart
```

### 디버깅
```bash
# 컨테이너 접속
docker exec -it discord-q-bot bash

# Q CLI 상태 확인
docker exec discord-q-bot q --version
docker exec discord-q-bot qchat --version

# 봇 로그 실시간 확인
docker logs -f discord-q-bot
```

## 📊 컨테이너 정보

### 이미지 사양
- **베이스 이미지**: Rocky Linux 9
- **Node.js**: 18.x
- **Q CLI**: 1.15.0
- **실행 사용자**: botuser (non-root)

### 볼륨 마운트
- `../config/config.yaml:/app/config.yaml:ro` - 봇 설정 파일
- `q_cli_data:/home/botuser/.q` - Q CLI 설정 및 캐시

### 환경 변수
- `NODE_ENV=production`
- `Q_CLI_CONFIG_DIR=/home/botuser/.q`
- `Q_CLI_CACHE_DIR=/home/botuser/.q/cache`

## 🔍 문제 해결

### 컨테이너가 시작되지 않는 경우
```bash
# 로그 확인
docker logs discord-q-bot

# 설정 파일 확인
docker exec discord-q-bot ls -la /app/config.yaml
```

### Q CLI 인증 문제
```bash
# 컨테이너 접속 후 수동 로그인
docker exec -it discord-q-bot bash
q login --license free
```

### 권한 문제
```bash
# 권한 확인
docker exec discord-q-bot ls -la /usr/local/bin/ | grep q

# 사용자 확인
docker exec discord-q-bot whoami
```

## 🔄 업데이트

### 코드 변경 후 재배포
```bash
cd docker
docker compose down
docker compose build --no-cache
docker compose up -d
```

### 설정 변경 후 재시작
```bash
cd docker
docker compose restart
```

## 📈 모니터링

### 헬스체크
컨테이너는 30초마다 헬스체크를 수행합니다:
```bash
# 헬스 상태 확인
docker ps --filter name=discord-q-bot
```

### 리소스 사용량
```bash
# 컨테이너 리소스 사용량 확인
docker stats discord-q-bot
```

## 🚨 주의사항

- **민감한 정보**: config/.env와 config/config.yaml에는 민감한 정보가 포함되므로 Git에 커밋하지 마세요
- **포트 충돌**: 다른 서비스와 포트 충돌이 없는지 확인하세요
- **볼륨 백업**: Q CLI 설정을 유지하려면 `q_cli_data` 볼륨을 백업하세요

## 📚 추가 자료

- [Docker Compose 문서](https://docs.docker.com/compose/)
- [Amazon Q CLI 문서](https://docs.aws.amazon.com/amazonq/)
- [Discord.js 가이드](https://discordjs.guide/)
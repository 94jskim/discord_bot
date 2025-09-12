# 설정 파일

Discord Q Bot의 설정 파일들

## 파일 목록

### config.yaml
봇의 주요 설정 파일
- Discord 봇 토큰
- 보안 설정 (허용된 채널, 사용자)
- Q CLI 제한 사항
- 봇 컨텍스트 및 성격
- 스트리밍 응답 설정

### .env
환경 변수 설정 파일
- Q CLI 인증 방법
- AWS 자격증명
- Discord 봇 토큰

### .env.example
환경 변수 예시 파일
- .env 파일 생성 시 참고용

## 설정 방법

1. 환경 변수 설정:
```bash
cp config/.env.example config/.env
# config/.env 파일 편집
```

2. 봇 설정:
```bash
# config/config.yaml 파일 편집
# Discord 봇 토큰 및 보안 설정 입력
```

## 주의사항

- `.env` 파일에는 민감한 정보가 포함되므로 Git에 커밋하지 마세요
- `config.yaml`에서 Discord 봇 토큰을 설정하거나 환경변수를 사용하세요
- 보안 설정에서 허용된 채널과 사용자를 제한하는 것을 권장합니다
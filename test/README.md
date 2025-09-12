# 테스트 스크립트

Discord Q Bot의 테스트 스크립트 모음

## 스크립트 목록

### setup-rocky.sh
Rocky Linux 기반 Discord Q Bot을 설정합니다.

```bash
bash test/setup-rocky.sh
```

### rebuild-and-test.sh
이미지를 재빌드하고 테스트를 실행합니다.

```bash
bash test/rebuild-and-test.sh
```

### verify-qcli.sh
Q CLI 설치 상태를 검증합니다.

```bash
bash test/verify-qcli.sh
```

### test-q-chat.sh
Q CLI chat 기능을 테스트합니다.

```bash
bash test/test-q-chat.sh
```

## 사용법

### 전체 설정 및 테스트
```bash
# 초기 설정
cd /path/to/discord_bot/test
bash setup-rocky.sh

# 재빌드 및 테스트
bash rebuild-and-test.sh
```

### 개별 테스트
```bash
# test 폴더에서 실행
cd /path/to/discord_bot/test
bash verify-qcli.sh
bash test-q-chat.sh
```

## 전제 조건

- Discord 봇 컨테이너가 실행 중이어야 합니다
- Q CLI가 정상적으로 설치되어 있어야 합니다
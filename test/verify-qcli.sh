#!/bin/bash

echo "=== Q CLI 설치 검증 ==="

# 컨테이너 실행 확인
if ! docker ps | grep -q discord-q-bot; then
    echo "❌ 컨테이너가 실행 중이 아닙니다."
    exit 1
fi

echo "1. Q CLI 바이너리 확인..."
docker exec discord-q-bot ls -la /usr/local/bin/ | grep -E "(q$|qchat|qterm)"

echo ""
echo "2. Q CLI 버전 확인..."
docker exec discord-q-bot q --version

echo ""
echo "3. QChat 버전 확인..."
docker exec discord-q-bot qchat --version

echo ""
echo "4. Q Chat 명령어 테스트..."
if docker exec discord-q-bot q chat --help > /dev/null 2>&1; then
    echo "✅ q chat 명령어 정상"
else
    echo "❌ q chat 명령어 오류"
    exit 1
fi

echo ""
echo "✅ Q CLI 설치 검증 완료!"
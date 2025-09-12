#!/bin/bash

echo "=== Discord Q Bot 재빌드 및 테스트 ==="

# 1. 기존 컨테이너 정리
echo "🧹 기존 컨테이너 정리 중..."
cd ../docker && docker compose down

# 2. 이미지 재빌드
echo "🏗️ 이미지 재빌드 중..."
docker compose build --no-cache

# 3. 컨테이너 실행
echo "🚀 컨테이너 실행 중..."
docker compose up -d

# 4. 컨테이너 시작 대기
echo "⏳ 컨테이너 시작 대기 중..."
sleep 5

# 5. Q CLI 설치 검증
echo "🔍 Q CLI 설치 검증 중..."
bash verify-qcli.sh

echo ""
echo "✅ 재빌드 및 검증 완료!"
echo ""
echo "다음 단계:"
echo "1. 로그인: docker exec -it discord-q-bot bash"
echo "2. Q CLI 로그인: q login --license free"
echo "3. 테스트: bash test-q-chat.sh"
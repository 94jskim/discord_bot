#!/bin/bash

echo "=== Discord Q Bot RockyLinux 설정 ==="

# 1. 기존 컨테이너 정리
echo "🧹 기존 컨테이너 정리 중..."
cd ../docker && docker compose down 2>/dev/null || true

# 2. 이미지 빌드
echo "🏗️  RockyLinux 기반 이미지 빌드 중..."
docker compose build

# 3. 컨테이너 실행
echo "🚀 컨테이너 실행 중..."
docker compose up -d

# 4. 권한 수정
echo "🔧 권한 수정 중..."
sleep 3
docker exec -u root discord-q-bot chown -R botuser:nodejs /home/botuser 2>/dev/null || true

# 5. Q CLI 설치 검증
echo "🔍 Q CLI 설치 검증 중..."
bash verify-qcli.sh

echo "✅ 설정 완료!"
echo ""
echo "로그인:"
echo "  docker exec -it discord-q-bot bash"
echo "  q login --license free"
echo ""
echo "테스트:"
echo "  bash test-q-chat.sh"
#!/bin/bash

echo "=== Q CLI Chat 테스트 ==="

# 컨테이너 실행 확인
if ! docker ps | grep -q discord-q-bot; then
    echo "❌ 컨테이너가 실행 중이 아닙니다."
    echo "   실행: cd ../docker && docker compose up -d"
    exit 1
fi

# 권한 수정
echo "🔧 권한 수정 중..."
docker exec -u root discord-q-bot chown -R botuser:nodejs /home/botuser 2>/dev/null || true

# qchat 바이너리 확인
echo "🔍 qchat 바이너리 확인..."
if ! docker exec discord-q-bot ls /usr/local/bin/qchat > /dev/null 2>&1; then
    echo "⚠️  qchat 바이너리가 없습니다. 컴테이너를 다시 빌드하세요."
    echo "   명령어: cd ../docker && docker compose down && docker compose build && docker compose up -d"
    exit 1
else
    echo "✅ qchat 바이너리 확인됨"
fi

# 로그인 상태 확인
echo "🔍 로그인 상태 확인..."
login_status=$(docker exec discord-q-bot q whoami 2>&1)

if echo "$login_status" | grep -q "Not logged in"; then
    echo "⚠️  로그인이 필요합니다."
    echo ""
    echo "수동 로그인 방법:"
    echo "1. docker exec -it discord-q-bot bash"
    echo "2. q login --license free"
    echo "3. 브라우저에서 인증 코드 입력"
    echo ""
    echo "로그인 후 다시 이 스크립트를 실행하세요."
    exit 1
else
    echo "✅ 로그인됨: $login_status"
fi

# Chat 테스트
echo ""
echo "💬 Q CLI Chat 테스트..."
echo "질문: 안녕하세요"

result=$(docker exec discord-q-bot bash -c 'echo "안녕하세요" | q chat --no-interactive 2>&1')

if echo "$result" | grep -q "error: No such file or directory"; then
    echo "❌ Chat 명령어 실행 실패"
    echo "오류: $result"
    exit 1
elif echo "$result" | grep -q "error: You are not logged in"; then
    echo "❌ 로그인 문제"
    echo "오류: $result"
    exit 1
else
    echo "✅ Chat 명령어 성공!"
    echo "응답:"
    echo "$result" | head -10
fi
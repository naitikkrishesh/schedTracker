#!/usr/bin/env bash
set -e

GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'

echo -e "${CYAN}╔══════════════════════════════════╗${NC}"
echo -e "${CYAN}║        SchedTracker Launcher     ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════╝${NC}"

if [ ! -f backend/.env ]; then
  echo -e "${YELLOW}⚠  backend/.env not found — copying from .env.example${NC}"
  cp backend/.env.example backend/.env
fi

echo -e "${GREEN}[1/4] Setting up Python virtualenv...${NC}"
cd backend
if [ ! -d venv ]; then python3 -m venv venv; fi
source venv/bin/activate
pip install -q --upgrade pip
pip install -q -r requirements.txt

echo -e "${GREEN}[2/4] Seeding admin account...${NC}"
python seed_admin.py

echo -e "${GREEN}[3/4] Starting FastAPI on http://localhost:8000 ...${NC}"
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

echo -e "${GREEN}[4/4] Installing frontend deps and starting Vite...${NC}"
cd frontend
if [ ! -f .env ]; then cp .env.example .env; fi
npm install --silent
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo -e "${CYAN}────────────────────────────────────${NC}"
echo -e "  Frontend → ${GREEN}http://localhost:3000${NC}"
echo -e "  Backend  → ${GREEN}http://localhost:8000${NC}"
echo -e "  API docs → ${GREEN}http://localhost:8000/docs${NC}"
echo -e "  Admin    → ${GREEN}admin@schedtracker.com / admin123${NC}"
echo -e "${CYAN}────────────────────────────────────${NC}"
echo -e "  Press ${YELLOW}Ctrl+C${NC} to stop all servers"
echo ""

trap "echo ''; echo 'Stopping...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT
wait

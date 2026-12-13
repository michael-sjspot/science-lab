@echo off
chcp 65001 >nul
cd /d %~dp0

echo 正在安装后端依赖...
cmd /c "cd server && npm install --no-fund --no-audit"

echo.
echo 正在安装前端依赖...
cmd /c "cd client && npm install --no-fund --no-audit"

echo.
echo 安装完成。双击 start.bat 即可启动网站。
pause

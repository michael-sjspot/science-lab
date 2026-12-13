@echo off
chcp 65001 >nul
cd /d %~dp0

echo ==================================
echo   知理实验室 - 启动中
echo ==================================
echo.

start "science-lab API" cmd /k "cd /d %~dp0server && node src/index.js"
timeout /t 2 >nul
start "science-lab Web" cmd /k "cd /d %~dp0client && npx vite"

echo API  : http://localhost:3001
echo 网站 : http://localhost:5173
echo.
echo 关闭两个命令行窗口即可停止服务。
timeout /t 4 >nul
start http://localhost:5173

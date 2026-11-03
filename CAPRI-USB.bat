@echo off
rem CAPRI (prueba en USB). Abre CAPRI desde la carpeta donde este este archivo, sea cual sea la letra.
start "" "%~dp0node_modules\electron\dist\electron.exe" "%~dp0."

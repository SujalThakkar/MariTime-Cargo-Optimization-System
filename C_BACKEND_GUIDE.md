# MaritimeOS — C Backend Guide 🚢

Your algorithms are currently running in **JavaScript** by default. We have now added a **C-based Backend** for high-performance optimization.

## 📁 Repository Structure
- `js/algorithms.js`: JavaScript implementations.
- `backend_c/`: C implementations (`knapsack.c`, `dijkstra.c`, `main.c`).
- `bridge.js`: Node.js server connecting the frontend to C.

## 🚀 How to Enable the C Backend

### 1. Install GCC (C Compiler)
If you see a `gcc not recognized` error, you need to install a compiler. On Windows, use this command in PowerShell:
```powershell
winget install BrechtSanders.WinLibs.POSIX.UCRT
```
*After installation, restart your terminal for the changes to take effect.*

### 2. Compile the C Code
Open a terminal in the main folder (`D:\SY\SEM-4\AOA\AlgoOptimizer`) and run:
```bash
gcc backend_c/main.c backend_c/knapsack.c backend_c/dijkstra.c -o backend.exe
```

### 3. Start the Bridge Server
In the project root, run:
```bash
node bridge.js
```

### 4. Check the Frontend
Refresh your browser. Look for: `🟢 Backend: C (via Node.js Bridge)`

## 🔬 Interaction Flow
1. **Frontend**: Calls `fetch('http://localhost:3000/run?algo=knapsack&arg1=500')`.
2. **Bridge (Node.js)**: Receives request and executes `backend.exe knapsack 500`.
3. **C Binary**: Processes the optimization and returns a JSON string to `stdout`.
4. **Bridge**: Captures `stdout` and sends the JSON back to the Browser.
5. **Frontend**: Updates the UI using the data computed by C.

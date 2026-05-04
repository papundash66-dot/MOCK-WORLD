// Data Structure exactly matching the 100 Question / 6 Section Requirement
const sectionConfig = [
    { name: "Math", range: [1, 20] },
    { name: "General Studies", range: [21, 40] },
    { name: "English", range: [41, 60] },
    { name: "Odia", range: [61, 75] },
    { name: "Computer", range: [76, 90] },
    { name: "Logical Reasoning", range: [91, 100] }
];

let examData = {};
let currentSectionName = sectionConfig[0].name;
let currentQIndex = 0; 
let studentInfo = { name: "Papun", district: "" };

// --- TIMER VARIABLES ---
let mainTimerInterval;
let qTimerInterval;
let totalSeconds = 90 * 60; // 90 Minutes Total
let qSeconds = 0;           // Individual Question Timer

// --- REAL-TIME ATTENDEES TRACKER ---
let sessionAttendees = [];

// 1. Generate 100 Mock Questions dynamically
function generateDatabase() {
    sectionConfig.forEach(sec => {
        examData[sec.name] = [];
        for (let i = sec.range[0]; i <= sec.range[1]; i++) {
            examData[sec.name].push({
                id: i,
                text: `Sample high-difficulty mock question number ${i} for ${sec.name}?`,
                options: ["Option A", "Option B", "Option C", "Option D"],
                correctAnswer: Math.floor(Math.random() * 4), 
                selectedAnswer: null,
                status: "not-visited" 
            });
        }
    });
}

// 2. Navigation & UI Control
function switchPage(pageId) {
    document.querySelectorAll('.page-container').forEach(el => {
        el.classList.add('hidden');
        el.classList.remove('active-page');
    });
    const target = document.getElementById(pageId);
    if(target) {
        target.classList.remove('hidden');
        target.classList.add('active-page');
    }
    window.scrollTo(0, 0); 
}

function goToDashboard() {
    const nameInput = document.getElementById('student-name').value.trim();
    const districtInput = document.getElementById('student-district').value;
    
    // --- STRICT LOGIN VALIDATION ---
    if (!nameInput || !districtInput) {
        alert("Please enter your Name and select your District to login!");
        return; 
    }

    studentInfo.name = nameInput;
    studentInfo.district = districtInput;
    
    document.getElementById('display-name').innerText = studentInfo.name;
    
    if(document.getElementById('panel-student-name')) {
        document.getElementById('panel-student-name').innerText = studentInfo.name;
        document.getElementById('avatar-initial').innerText = studentInfo.name.charAt(0).toUpperCase();
    }
    
    switchPage('page-dashboard');
}

// Generates 5 unlocked mock tests automatically for the selected exam
function goToExamDetails(examName) {
    document.getElementById('selected-exam-title').innerText = examName + " Prelims 2026";
    
    const container = document.getElementById('mock-list-container');
    container.innerHTML = ''; 
    
    for(let i = 1; i <= 5; i++) {
        const mockItem = document.createElement('div');
        mockItem.className = 'mock-item';
        mockItem.innerHTML = `
            <div class="mock-info">
                <h4>Full Length Mock Test - ${i}</h4>
                <span class="badge green">Available</span>
            </div>
            <button class="btn btn-primary" onclick="startExam()">Start Test</button>
        `;
        container.appendChild(mockItem);
    }
    
    switchPage('page-exam-details');
}

// --- PANEL TOGGLE LOGIC ---
function togglePanel() {
    const panel = document.getElementById('question-panel');
    const btn = document.getElementById('toggle-panel-btn');
    
    panel.classList.toggle('panel-hidden');
    
    if(panel.classList.contains('panel-hidden')) {
        btn.innerText = '❮';
    } else {
        btn.innerText = '❯';
    }
}

// --- TIMER LOGIC ---
function formatTime(sec) {
    let m = Math.floor(sec / 60);
    let s = sec % 60;
    return `${m < 10 ? '0'+m : m}:${s < 10 ? '0'+s : s}`;
}

function startTimers() {
    totalSeconds = 90 * 60; 
    clearInterval(mainTimerInterval);
    
    document.getElementById('main-timer').innerText = formatTime(totalSeconds);
    
    mainTimerInterval = setInterval(() => {
        totalSeconds--;
        document.getElementById('main-timer').innerText = formatTime(totalSeconds);
        
        if(totalSeconds <= 0) {
            clearInterval(mainTimerInterval);
            submitExam(); 
        }
    }, 1000);
}

function startQuestionTimer() {
    qSeconds = 0; 
    clearInterval(qTimerInterval);
    
    document.getElementById('q-timer').innerText = formatTime(qSeconds);
    
    qTimerInterval = setInterval(() => {
        qSeconds++;
        document.getElementById('q-timer').innerText = formatTime(qSeconds);
    }, 1000);
}

// 3. Live Exam Engine
function startExam() {
    generateDatabase(); 
    currentSectionName = sectionConfig[0].name;
    switchPage('page-live-exam');
    renderTabs();
    loadQuestion(currentSectionName, 0);
    startTimers(); 
}

function renderTabs() {
    const tabsContainer = document.getElementById('section-tabs');
    tabsContainer.innerHTML = '';
    sectionConfig.forEach(sec => {
        const btn = document.createElement('button');
        btn.className = `tab-btn ${sec.name === currentSectionName ? 'active' : ''}`;
        btn.innerText = sec.name;
        btn.onclick = () => {
            currentSectionName = sec.name;
            loadQuestion(sec.name, 0);
            renderTabs();
        };
        tabsContainer.appendChild(btn);
    });
}

function loadQuestion(sectionName, localIndex) {
    currentSectionName = sectionName;
    currentQIndex = localIndex;
    const q = examData[sectionName][localIndex];
    
    if(q.status === "not-visited") q.status = "not-answered";

    document.getElementById('q-number').innerText = `Question ${q.id}`;
    document.getElementById('q-text').innerText = q.text;
    
    const optsContainer = document.getElementById('options-container');
    optsContainer.innerHTML = '';
    q.options.forEach((opt, i) => {
        const label = document.createElement('label');
        label.className = 'option-label';
        label.innerHTML = `<input type="radio" name="current_q_opt" value="${i}" ${q.selectedAnswer === i ? 'checked' : ''}> ${opt}`;
        optsContainer.appendChild(label);
    });

    const secRangeObj = sectionConfig.find(s => s.name === sectionName);
    document.getElementById('current-section-label').innerText = `${sectionName.toUpperCase()} (${secRangeObj.range[0]}-${secRangeObj.range[1]})`;
    
    renderPalette();
    startQuestionTimer(); 
}

function renderPalette() {
    const grid = document.getElementById('palette-grid');
    grid.innerHTML = '';
    
    examData[currentSectionName].forEach((q, index) => {
        const btn = document.createElement('button');
        btn.className = `pal-btn ${q.status} ${index === currentQIndex ? 'current' : ''}`;
        btn.innerText = q.id;
        btn.onclick = () => loadQuestion(currentSectionName, index);
        grid.appendChild(btn);
    });
}

// 4. Question Action Handlers
function getSelectedOption() {
    const selected = document.querySelector('input[name="current_q_opt"]:checked');
    return selected ? parseInt(selected.value) : null;
}

function saveAndNext() {
    const q = examData[currentSectionName][currentQIndex];
    const selected = getSelectedOption();
    
    if (selected !== null) {
        q.selectedAnswer = selected;
        q.status = "answered";
    } else {
        q.status = "not-answered";
    }
    moveToNext();
}

function markForReview() {
    const q = examData[currentSectionName][currentQIndex];
    q.selectedAnswer = getSelectedOption(); 
    q.status = "marked";
    moveToNext();
}

function clearResponse() {
    const q = examData[currentSectionName][currentQIndex];
    q.selectedAnswer = null;
    q.status = "not-answered";
    loadQuestion(currentSectionName, currentQIndex); 
}

function moveToNext() {
    if (currentQIndex < examData[currentSectionName].length - 1) {
        loadQuestion(currentSectionName, currentQIndex + 1);
    } else {
        const secIndex = sectionConfig.findIndex(s => s.name === currentSectionName);
        if(secIndex < sectionConfig.length - 1) {
            currentSectionName = sectionConfig[secIndex + 1].name;
            loadQuestion(currentSectionName, 0);
            renderTabs();
        } else {
            renderPalette(); 
        }
    }
}

// 5. Result, Leaderboard & Calculation
function submitExam() {
    clearInterval(mainTimerInterval);
    clearInterval(qTimerInterval);

    let attempted = 0, correct = 0, incorrect = 0, skipped = 0;

    sectionConfig.forEach(sec => {
        examData[sec.name].forEach(q => {
            if (q.selectedAnswer !== null) {
                attempted++;
                if (q.selectedAnswer === q.correctAnswer) {
                    correct++;
                } else {
                    incorrect++;
                }
            } else {
                skipped++;
            }
        });
    });

    const score = correct - (incorrect * 0.25);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    document.getElementById('res-score').innerText = `${score.toFixed(2)} / 100`;
    document.getElementById('res-correct').innerText = correct;
    document.getElementById('res-incorrect').innerText = incorrect;
    document.getElementById('res-skipped').innerText = skipped;
    document.getElementById('res-accuracy').innerText = `${accuracy}%`;

    const currentSubmission = { 
        name: studentInfo.name, 
        score: score, 
        isUser: true, 
        timestamp: Date.now() 
    };
    
    sessionAttendees.push(currentSubmission);
    
    sessionAttendees.sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        return a.timestamp - b.timestamp; 
    });
    
    const totalAttended = sessionAttendees.length; 
    const calculatedRank = sessionAttendees.findIndex(student => student.timestamp === currentSubmission.timestamp) + 1;
    
    document.getElementById('res-rank').innerText = `${calculatedRank} / ${totalAttended}`;

    generateLeaderboard(sessionAttendees, currentSubmission.timestamp);

    const alertBox = document.getElementById('cutoff-alert');
    if(score >= 81) {
        alertBox.className = "alert alert-success";
        alertBox.innerText = `Excellent ${studentInfo.name}! You cleared the desired cut-off of 81.`;
    } else {
        alertBox.className = "alert alert-danger";
        alertBox.innerText = `Oh No!!! ${studentInfo.name.toUpperCase()}, You have not reached desired cut-off Range! (Score: ${score.toFixed(2)} | Cut-off: 81)`;
    }

    switchPage('page-result');
    generateSolutions();
}

function generateLeaderboard(sortedAttendees, currentTimestamp) {
    const tbody = document.getElementById('leaderboard-body');
    tbody.innerHTML = '';
    
    const top10 = sortedAttendees.slice(0, 10);
    
    top10.forEach((student, index) => {
        const isCurrentSubmission = student.timestamp === currentTimestamp;
        
        const tr = document.createElement('tr');
        if(isCurrentSubmission) tr.style.backgroundColor = "#e0e7ff"; 
        
        tr.innerHTML = `
            <td><strong>#${index + 1}</strong></td>
            <td>${student.name} ${isCurrentSubmission ? '(You)' : ''}</td>
            <td><strong style="color:#22c55e">${student.score.toFixed(2)}</strong></td>
        `;
        tbody.appendChild(tr);
    });
    
    const userRankIndex = sortedAttendees.findIndex(s => s.timestamp === currentTimestamp);
    
    if(userRankIndex >= 10) {
         const trDots = document.createElement('tr');
         trDots.innerHTML = `<td colspan="3" style="color:#64748b; font-weight:bold;">...</td>`;
         tbody.appendChild(trDots);
         
         const userResult = sortedAttendees[userRankIndex];
         const trUser = document.createElement('tr');
         trUser.style.backgroundColor = "#e0e7ff";
         trUser.innerHTML = `
            <td><strong>#${userRankIndex + 1}</strong></td>
            <td>${userResult.name} (You)</td>
            <td><strong style="color:#22c55e">${userResult.score.toFixed(2)}</strong></td>
        `;
         tbody.appendChild(trUser);
    }
}

// 6. Analysis & Solutions
function viewAnalysis() {
    switchPage('page-analysis');
    
    const tbody = document.getElementById('analysis-table-body');
    tbody.innerHTML = '';

    sectionConfig.forEach(sec => {
        let sAtt = 0, sCor = 0, sInc = 0, sSkip = 0;
        
        examData[sec.name].forEach(q => {
            if (q.selectedAnswer !== null) {
                sAtt++;
                if (q.selectedAnswer === q.correctAnswer) sCor++;
                else sInc++;
            } else {
                sSkip++;
            }
        });

        const sScore = sCor - (sInc * 0.25);
        const sAcc = sAtt > 0 ? Math.round((sCor / sAtt) * 100) : 0;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="padding: 15px; text-align: left; font-weight: bold;">${sec.name}</td>
            <td>${sAtt}</td>
            <td style="color: #22c55e; font-weight: bold;">${sCor}</td>
            <td style="color: #ef4444; font-weight: bold;">${sInc}</td>
            <td>${sSkip}</td>
            <td>${sAcc}%</td>
            <td style="font-weight: bold;">${sScore.toFixed(2)}</td>
        `;
        tbody.appendChild(tr);
    });
}

function viewSolutions() {
    switchPage('page-solutions');
}

function generateSolutions() {
    const container = document.getElementById('solutions-container');
    container.innerHTML = '';
    
    sectionConfig.forEach(sec => {
        examData[sec.name].forEach(q => {
            let statusText = "Skipped";
            let statusColor = "#64748b"; 
            
            if(q.selectedAnswer !== null) {
                if(q.selectedAnswer === q.correctAnswer) {
                    statusText = "Correct"; statusColor = "#22c55e"; 
                } else {
                    statusText = "Incorrect"; statusColor = "#ef4444"; 
                }
            }

            const card = document.createElement('div');
            card.className = 'solution-card';
            card.innerHTML = `
                <div class="sol-header">
                    <strong>Q${q.id}. (${sec.name})</strong>
                    <span style="color: ${statusColor}; font-weight: 900;">${statusText}</span>
                </div>
                <p class="fw-bold" style="margin-bottom: 15px;">${q.text}</p>
                <p style="margin-bottom: 5px;"><strong>Your Answer:</strong> ${q.selectedAnswer !== null ? q.options[q.selectedAnswer] : '<span style="color:#ef4444">Not Attempted</span>'}</p>
                <p><strong>Correct Answer:</strong> <span style="color:#22c55e; font-weight:bold;">${q.options[q.correctAnswer]}</span></p>
                <div class="sol-detail">
                    <strong>Detailed Solution:</strong><br><br>
                    To solve this problem effectively, we must look at the principles behind ${sec.name}. The correct option is ${q.options[q.correctAnswer]} because... 
                </div>
            `;
            container.appendChild(card);
        });
    });
}

// 7. 100% BULLETPROOF NATIVE PDF DOWNLOADER
function downloadPDF() {
    // Get the HTML content of the solutions
    const solutionsHTML = document.getElementById('solutions-container').innerHTML;

    // Open a new temporary background window
    const printWindow = window.open('', '_blank');

    // Write the exact layout into the new window for a perfect PDF format
    printWindow.document.write(`
        <html>
        <head>
            <title>MOCK WORLD - Solutions PDF</title>
            <style>
                @page { margin: 20mm; }
                body { 
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                    color: #333; 
                    line-height: 1.6; 
                }
                .pdf-header { 
                    text-align: center; 
                    margin-bottom: 30px; 
                }
                .pdf-header h1 { 
                    color: #1e3a8a; 
                    margin: 0; 
                    font-size: 28px; 
                }
                .pdf-header p { 
                    color: #64748b; 
                    margin: 5px 0 0 0; 
                    font-weight: bold; 
                }
                .solution-card { 
                    margin-bottom: 25px; 
                    padding: 20px; 
                    border: 1px solid #cbd5e1; 
                    border-radius: 8px; 
                    page-break-inside: avoid; /* Prevents questions from cutting in half across pages */
                }
                .sol-header { 
                    display: flex; 
                    justify-content: space-between; 
                    border-bottom: 2px solid #f1f5f9; 
                    padding-bottom: 10px; 
                    margin-bottom: 15px; 
                    font-size: 18px; 
                }
                .fw-bold { 
                    font-weight: bold; 
                    margin-bottom: 15px; 
                    font-size: 16px; 
                }
                .sol-detail { 
                    background: #f8fafc; 
                    padding: 15px; 
                    border-left: 4px solid #2563eb; 
                    margin-top: 15px; 
                    border-radius: 4px; 
                }
            </style>
        </head>
        <body>
            <div class="pdf-header">
                <h1>MOCK WORLD</h1>
                <p>Detailed Exam Solutions</p>
                <hr style="border: 1px solid #e2e8f0; margin-top: 15px;">
            </div>
            ${solutionsHTML}
        </body>
        </html>
    `);

    // Close the document to finish loading
    printWindow.document.close();

    // Trigger the native print/save dialog automatically
    setTimeout(() => {
        printWindow.print();
    }, 250);
}
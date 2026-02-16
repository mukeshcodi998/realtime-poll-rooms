Project Overview

Real-Time Poll Rooms is a full-stack web application that allows users to create live polls, share them instantly via a unique link, and view real-time voting results. The application ensures fairness using anti-abuse mechanisms and supports persistent data storage using MongoDB Atlas.

This project demonstrates full-stack development skills using modern technologies and real-time communication.

Features
✅ Core Features

Create polls with multiple options

Shareable poll link generation

Real-time vote updates using Socket.io

Animated progress bars for live results

Optional expiry date for polls

Countdown timer with dynamic color change

Persistent data storage (MongoDB Atlas)

🔐 Fairness / Anti-Abuse Mechanisms

1️⃣ One Vote Per Device

Each user gets a unique voterId stored in localStorage.

Backend verifies the voter ID before allowing a vote.

Prevents duplicate voting from the same device.

2️⃣ Backend Expiry Enforcement

Poll automatically closes after expiry time.

Backend blocks votes after deadline.

Prevents late vote manipulation.

🎨 UI Enhancements

Modern responsive card-based design

Animated progress bars

Countdown timer with warning colors:

🟣 Normal

🟠 < 5 minutes

🔴 < 1 minute (blinking)

Remove option button before submission

“You already voted” indicator

Poll closed state message

Share button with clipboard copy

<div align="center">
  <img src="https://img.shields.io/badge/Status-Active-brightgreen" alt="Status" />
  <img src="https://img.shields.io/badge/Hackathon-Guidewire%20DEVTrails%202026-blue" alt="Hackathon" />
  <img src="https://img.shields.io/badge/Team-Codestorm-orange" alt="Team" />

  # 🚀 Parametric Insurance for Gig Workers
  **Guidewire DEVTrails 2026 — Phase 1**
  <p>Protecting daily income automatically when real-world conditions affect work. No forms. No waiting. No friction.</p>
</div>

<br />

## 🧩 The Problem
Gig workers earn daily. That’s their biggest strength — and also their biggest risk. On days with **heavy rain**, **extreme heat**, or **bad air quality**, they simply can’t work the same way. 

The result? 👉 **Direct income loss.**

There’s currently no system that understands these conditions in real time and protects income automatically. Traditional insurance doesn’t help here—it’s slow, claim-based, and not built for the realities of daily earners.

## 💡 What We’re Building
We’re building a parametric insurance platform focused on one thing: **instant financial protection against environmental hazards**. 

Instead of filing claims, the system works completely automatically:
1. It monitors environmental data continuously.
2. It detects when conditions cross a risk threshold.
3. It triggers a payout instantly.

## 🎯 Who This Is For
- **Delivery Partners**: Zomato, Swiggy, Blinkit
- **Ride Drivers**: Uber, Ola
- **Anyone** whose income depends on outdoor conditions

---

## ⚙️ How It Works (Simplified Flow)
```text
Worker registers
     ↓
System tracks weather + AQI data
     ↓
AI checks for risky conditions
     ↓
If threshold is met → payout triggered
     ↓
Worker receives money instantly
```

### 🏗️ System Overview
We’ve broken the system architecture down into four main phases based on our system diagram:

1. **RegisterGigWorker**: Handles onboarding, collects basic details, verifies identity, and creates the worker profile.
2. **MonitorEnvironmentalData**: Runs continuously to pull real-time data from weather and AQI sources, flags potential risk situations, and continuously monitors them.
3. **TriggerPayout**: Core logic that checks if the risk threshold is met, calculates the payout amount, sends the money instantly, and logs the event.
4. **HandleClaimDispute**: If something goes wrong, the worker can request a review. The system checks the data again, requires human validation if needed, and learns from the decision to improve future processing.

## 🧠 Where AI Comes In
At this stage (Phase 1), AI is conceptual but clearly defined. Its role is twofold:
- Detecting patterns in environmental data to identify risk conditions.
- Helping prevent misuse, fraud, and anomalies.

## 🔑 What Makes This Different
- **No claim process**: Payouts are entirely automatic based on parametric data.
- **Built for gig workers**: Designed acknowledging their ecosystem. 
- **Weekly model**: Unlike yearly traditional insurance, this operates on highly-relevant, weekly subscription cycles.
- **Fast, simple, scalable**: Reacts to the world in real-time.

## 📊 Assumptions We’re Making
- Workers have access to smartphones.
- Environmental data APIs are reliable.
- Payments can be handled digitally via UPI/wallet.
- Workers are okay with a weekly subscription model.

## 🌍 Why This Matters
Gig workers don’t need complicated insurance. **They need predictable income.** 
This system shifts the idea of insurance from *"prove your loss"* to *"we already know you were affected"*.

---

## 🔭 What Comes Next
For the next phase after DEVTrails, we plan to:
- Integrate live, real-time APIs (Weather + AQI).
- Build the full working trigger engine in production.
- Prototype end-to-end payouts.
- Add and train the basic AI model for robust risk detection.

## 🏁 Closing Thought
*This isn’t just insurance. It’s a system that reacts to the real world — in real time.*

---

## 👥 Team Codestorm
- **Deepak**
- **Divya**
- **Chiran**
- **Ayush**

# SheBuilds Safety System Documentation

The Safety System is the core differentiator of SheBuilds. It is designed to ensure women feel secure and protected when accepting both digital and physical gigs.

## 1. Pre-Work: Trust Indicators
Before accepting a job, workers have access to three primary safety signals:
- **Trust Score**: A numerical value (0-100) assigned to employers based on their verification status, payment history, and past behavior.
- **Risk Level**: Each gig is categorized as `Low`, `Moderate`, or `High` risk. 
  - *Low*: Remote or verified corporate office.
  - *Moderate*: Public local areas (e.g., coffee shop meeting).
  - *High*: Private residences or late-night shifts.
- **Reviews**: Verifiable feedback exclusively from other female workers who have completed jobs for the employer.

*(Note: A heatmap placeholder feature can also be integrated to visually map safe zones for local gigs.)*

## 2. During Work: Active Protection
When a worker begins a task, they can activate **Safety Mode**.

### 2.1 Check-ins
Workers are encouraged to perform periodic "check-ins" by tapping a button on their "My Work" dashboard. This logs a secure timestamp.

### 2.2 Inactivity Detection
If Safety Mode is active and the worker is inactive for a predefined period (5 minutes), the system assumes potential danger and triggers a high-visibility alert banner: "Are you safe?". If the worker does not respond, emergency protocols (e.g., notifying safety contacts) could be initiated in a real-world scenario.

## 3. Post-Work: Secure Escrow
Financial safety is just as important. The platform holds funds in escrow. Once the worker marks the job as completed, the employer confirms, and funds are immediately released (`Order.status = 'paid'`). This eliminates the risk of unpaid labor.

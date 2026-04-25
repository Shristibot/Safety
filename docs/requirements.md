# SheBuilds: Product Requirements

## 1. Product Vision
A digital platform empowering women to find safe, flexible, part-time, and skill-based work across tech and non-tech domains. The platform distinguishes itself by being a trust and safety-first ecosystem, not just a job board.

## 2. User Personas
### Maya (The Worker)
- **Background**: A 28-year-old mother of two, looking to re-enter the workforce part-time. She has skills in graphic design and data entry (both tech and non-tech).
- **Pain Points**: Needs flexible hours, fears being scammed or unsafe when taking offline/gig jobs, lacks confidence due to a career gap.
- **Goals**: Wants reliable income, clear safety indicators before accepting a job, and a way to signal for help if an offline gig feels unsafe.

### Sarah (The Employer)
- **Background**: A small business owner needing temporary help for event coordination (non-tech) and website updates (tech).
- **Pain Points**: Struggles to find reliable, vetted gig workers. 
- **Goals**: Wants a streamlined process to hire, track progress, and pay securely once work is completed.

## 3. Core Flows

### 3.1. Onboarding Flow
1. User creates an account selecting their role (`worker` or `employer`).
2. Worker inputs their skills (tech/non-tech) and emergency safety contacts.
3. Employer inputs business details.
4. System initializes a baseline Trust Score for the user.

### 3.2. Job Discovery Flow
1. Worker navigates to the Job Dashboard.
2. Worker applies filters (tech vs. non-tech, remote vs. on-site).
3. Worker selects a job to view details.
4. **Safety Check**: Worker reviews the Employer's Trust Score, the Job's Risk Level, and past reviews from other women.
5. Worker accepts the job if they feel safe and comfortable.

### 3.3. Safety System & Work Lifecycle Flow
1. Worker goes to the "My Work" dashboard.
2. Worker activates "Safety Mode" before beginning the task (especially for on-site gigs).
3. **During Work**: Worker performs periodic "check-ins" (system logs timestamp).
4. **Inactivity Detection**: If the worker is inactive for 5 minutes, a prompt "Are you safe?" appears.
5. **Completion**: Worker marks the task as completed.

### 3.4. Escrow & Payment Flow (Mock)
1. Job is completed by the Worker.
2. Employer reviews the work and confirms completion.
3. System automatically releases funds (mock logic updates `Order.status` to `paid`).

## 4. Gap Analysis: Fiverr/Upwork vs. SheBuilds
While platforms like Fiverr and Upwork dominate digital freelance work, they have significant gaps:
- **Offline Gig Safety**: They offer little to no safety mechanisms for in-person or localized gigs (e.g., event help, local tutoring). SheBuilds introduces "Safety Mode", live check-ins, and inactivity detection.
- **Trust Context**: Generic ratings on Fiverr/Upwork don't provide a "Safety" or "Risk Level" context tailored to vulnerable workers.
- **Ecosystem Focus**: They are purely transactional. SheBuilds is an empowering ecosystem built specifically for women, combining financial opportunity with physical and digital safety.

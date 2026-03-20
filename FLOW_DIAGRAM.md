# 🌊 Flow Visualization
*A beautifully styled Mermaid representation of the **Parametric Insurance Platform**.*

```mermaid
flowchart LR
    %% Set Class Styles mimicking the original diagram
    classDef redNode fill:#ffe6e6,stroke:#ff4d4d,stroke-width:2px,color:#d10000;
    classDef blueNode fill:#e6f2ff,stroke:#4d94ff,stroke-width:2px,color:#004080;
    classDef greenNode fill:#e6ffe6,stroke:#4dff4d,stroke-width:2px,color:#006600;
    classDef orangeNode fill:#fff2e6,stroke:#ffa64d,stroke-width:2px,color:#cc5200;
    classDef labelNode fill:#f2f2f2,stroke:none,color:#333;

    %% Nodes Definitions
    Start["Start Parametric Insurance<br/>Platform"]:::redNode
    End["End Parametric Insurance<br/>Platform"]:::redNode
    
    RegWorker["Register Gig Worker"]:::blueNode
    ColDetails["Collect worker's personal<br/>and employment details"]:::blueNode
    VerIdentity["Verify worker's identity<br/>and eligibility"]:::blueNode
    OnbWorker["Onboard worker to the<br/>insurance platform"]:::blueNode
    AssignID["Assign unique worker ID<br/>and create profile"]:::blueNode
    
    MonData["Monitor Environmental<br/>Data"]:::blueNode
    IntSources["Integrate with real-time<br/>data sources"]:::greenNode
    ContTrack["Continuously track<br/>relevant environmental<br/>conditions"]:::blueNode
    AppAI["Apply AI-powered<br/>algorithms to analyze<br/>data patterns"]:::orangeNode
    IdRisks["Identify potential risks or<br/>hazardous conditions"]:::blueNode
    
    TrgPayout["Trigger Automatic<br/>Payout"]:::orangeNode
    DetCond["Detect environmental<br/>conditions that meet<br/>payout criteria"]:::orangeNode
    RetPolicy["Retrieve worker's<br/>insurance policy details"]:::orangeNode
    CalPayout["Calculate the appropriate<br/>payout amount based<br/>on policy terms"]:::blueNode
    InitPayout["Initiate instant payout to<br/>the worker's account"]:::greenNode
    UpdHist["Update worker's payout<br/>history and insurance<br/>coverage"]:::orangeNode
    
    HandleDisp["Handle Claim Disputes"]:::orangeNode
    RecReq["Receive worker's request<br/>for claim review"]:::greenNode
    InvData["Investigate the<br/>environmental data and<br/>payout decision"]:::greenNode
    EngExp["Engage human experts to<br/>validate the payout trigger"]:::greenNode
    ComRes["Communicate the<br/>resolution to the worker"]:::orangeNode
    UpdAlgo["Update the platform's<br/>decision-making algorithms"]:::blueNode
    
    %% Labels for edges
    HazCond["Hazardous Conditions<br/>Detected"]:::labelNode
    ClaimDisp["Claim Dispute"]:::labelNode

    %% Register Sub-Flow
    Start --> RegWorker
    RegWorker --> ColDetails --> VerIdentity --> OnbWorker --> AssignID
    
    %% Monitor Sub-Flow
    RegWorker --> MonData
    MonData --> IntSources --> ContTrack --> AppAI --> IdRisks
    
    %% Trigger Payout Sub-Flow
    MonData --- HazCond --> TrgPayout
    TrgPayout --> DetCond --> RetPolicy --> CalPayout --> InitPayout --> UpdHist
    
    %% End Edge
    TrgPayout --> End
    
    %% Handle Dispute Sub-Flow
    TrgPayout --- ClaimDisp --> HandleDisp
    HandleDisp --> RecReq --> InvData --> EngExp --> ComRes --> UpdAlgo

```

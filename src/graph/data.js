// The graph of me. Each node with `children` is a subgraph that opens on click.
// depth 0 = me, 1 = hubs, 2 = items, 3 = details. Keep any one level to ~4 children so it stays readable.
// `rel` is the label on the edge from the parent. `url` adds a button in the side panel.

// Set this to your channel URL to show a "Watch on YouTube" button on the Piano node.
export const YOUTUBE_URL = "https://www.youtube.com/channel/UC_zvGSOiWdf4JxrwJhXJ4cA";

export const LINKS = {
  linkedin: "https://www.linkedin.com/in/bshah05",
  github: "https://github.com/bhavrish",
};

export const tree = {
  id: "me", label: "Bhavesh", kind: "Person",
  desc: "I build distributed systems for agentic AI, currently focused on knowledge graphs. I'm a founding engineer on AWS Context, and before that spent 2.5 years on data connectivity at Amazon QuickSight. Rice CS '22.",
  children: [
    { id: "work", label: "Work", kind: "Experience", rel: "WORKED_ON", hex: "#1f8a7a",
      desc: "Four years at AWS. First data connectivity and ingestion on QuickSight, now knowledge graphs for agents on AWS Context.",
      children: [
        { id: "ctx", label: "AWS Context", sub: "2025 – now", rel: "FOUNDING_ENG",
          desc: "A knowledge-graph retrieval service that gives AI agents secure access to enterprise data. I helped take it from an internal Amazon Quick capability to a standalone AWS service, now generally available.",
          url: "https://aws.amazon.com/data/context/", urlLabel: "AWS Context",
          children: [
            { id: "retr", label: "Retrieval", rel: "BUILT", desc: "The layer that lets agents query knowledge graphs: graph search and traversal, SQL-based querying, and agentic retrieval." },
            { id: "mcp", label: "MCP & agents", rel: "BUILT", desc: "Context's agentic surface: MCP integration, Amazon Bedrock AgentCore Gateway support so customers can connect their own MCP servers, plus plugins and skills on agent marketplaces." },
            { id: "authz", label: "Authorization", rel: "OWNED", desc: "End to end: IAM-based access control, forward access sessions, customer-delegated data access roles, and inbound OAuth for MCP clients." },
            { id: "ing", label: "Graph ingestion", rel: "DESIGNED", desc: "For the original Quick knowledge graph: transactional, atomic ingestion that applies only the minimal diff and keeps the semantic search index in sync." },
          ] },
        { id: "qs", label: "QuickSight", sub: "2023 – 2025", rel: "SDE",
          desc: "Owned data connectivity and ingestion, widening the range of data sources customers can analyze.",
          children: [
            { id: "glue", label: "Glue + Zero-ETL", rel: "LED", desc: "Brought AWS Glue's connector catalog to QuickSight. The Zero-ETL flow lands data in an Iceberg table that QuickSight reads into SPICE, orchestrated with Step Functions, Lambda, SQS and EventBridge. I designed its security model." },
            { id: "sheets", label: "Google Sheets", rel: "SHIPPED", desc: "Connector GA: large-scale ETL, customer-managed-key encryption, and customer-side credential storage. I co-authored the launch blog." },
            { id: "oauth", label: "OAuth & RBAC", rel: "BUILT", desc: "X.509 two-legged OAuth for Snowflake and Starburst through customers' own IdPs, plus a generic role-based access model for data connectors." },
            { id: "os", label: "Search migration", rel: "LED", desc: "Moved datasource search off a shared Elasticsearch cluster onto a dedicated OpenSearch cluster with a runtime dual-write backfill. Customers saw no impact." },
          ] },
        { id: "intern", label: "Internships", sub: "2021 – 2022", rel: "INTERNED",
          desc: "Three internships during college: AWS, Amazon, and a research lab.",
          children: [
            { id: "i-aws", label: "AWS QuickSight", sub: "2022", rel: "AT", desc: "Redesigned VPC connection deletion as an async, serverless workflow on Step Functions and Lambda, with rollback and retry so nothing is orphaned in customer accounts." },
            { id: "i-amz", label: "Amazon Shopping Cart", sub: "2021", rel: "AT", desc: "On the Amazon Shopping Cart team in Seattle. A Java/Spring load-testing tool whose multithreaded engine replays production-like cart traffic so teams can audit performance before release." },
            { id: "i-kinder", label: "Kinder Institute", sub: "2021", rel: "AT", desc: "Research assistant. A React + ApexCharts dashboard of Hurricane Harvey recovery funding, and Python scrapers that turned public sources into datasets." },
          ] },
      ] },
    { id: "proj", label: "Projects", kind: "Projects", rel: "BUILT", hex: "#c4552f",
      desc: "Things I made outside of work.",
      children: [
        { id: "mm", label: "MoneyMiles", sub: "startup", rel: "CO_FOUNDED", desc: "A running-coach startup I co-founded. Won $25K at CCNY's Zahn Final Pitch Night." },
        { id: "ss", label: "StreetSync", sub: "HackDartmouth", rel: "BUILT", desc: "An iOS app for street performers to share their live location, with a heat map of the best places to perform in NYC." },
        { id: "sc", label: "SportsConnect", sub: "HackNYU", rel: "BUILT", desc: "An iOS app to find gym buddies and pickup games nearby." },
      ] },
    { id: "edu", label: "Education", kind: "Education", rel: "STUDIED_AT", hex: "#5b4bc4",
      desc: "B.S. in Computer Science with a Minor in Data Science from Rice University, after Stuyvesant High School in New York.",
      children: [
        { id: "rice", label: "Rice University", sub: "B.S. CS · 2018 – 2022", rel: "BS_CS", desc: "B.S. in Computer Science, Minor in Data Science. HackRice Tracks & Workshops co-chair, RemixCS mentor, TA for COMP 330, and taught a CodePath Android course." },
        { id: "stuy", label: "Stuyvesant High School", sub: "High school · 2014 – 2018", rel: "HIGH_SCHOOL", desc: "High school in New York City. Co-founded the Stuyvesant Piano Club. Math Team." },
      ] },
    { id: "life", label: "Interests", kind: "Life", rel: "ENJOYS", hex: "#b8366f",
      desc: "What I do when I'm not building graphs.",
      children: [
        { id: "run", label: "Running", rel: "ENJOYS",
          desc: "Distance running — enough that I co-founded a running-coach startup.",
          children: [
            { id: "philly", label: "Philadelphia Marathon", rel: "FINISHED", desc: "Full marathon, 26.2 miles through Philly." },
            { id: "houston", label: "Houston Half", rel: "FINISHED", desc: "Half marathon in Houston." },
            { id: "chinmoy", label: "Sri Chinmoy Half", rel: "FINISHED", desc: "Sri Chinmoy half marathon." },
          ] },
        { id: "piano", label: "Piano", rel: "PLAYS",
          desc: "Playing since high school, where I co-founded the Stuyvesant Piano Club.",
          url: YOUTUBE_URL || undefined, urlLabel: "Watch on YouTube" },
        { id: "food", label: "Food", rel: "ENJOYS", desc: "Vegetarian, and always hunting for the next great vegetarian spot in New York." },
      ] },
    { id: "blog", label: "Writing", kind: "Blog", sub: "blog", rel: "WRITES", hex: "#2a7fa8",
      desc: "Notes on knowledge graphs, retrieval, and building for agents.",
      url: "#/blog", urlLabel: "Read the blog", internal: true },
  ],
};

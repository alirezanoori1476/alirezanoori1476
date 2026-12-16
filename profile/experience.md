# Alireza Noori

**Senior Backend Engineer (.NET)**

I build distributed systems in C# and ASP.NET Core. For more than five years, I’ve worked on trading services, recruiting platforms and internal tools for logistics teams. I use benchmarks and production metrics to check whether changes to a system improve its performance.

[GitHub profile](https://github.com/alirezanoori1476) · [LinkedIn](https://www.linkedin.com/in/alireza-noori-66284620a/)

## Professional experience

### ASA Co. (Agah Group) — Senior .NET Developer

January 2023 – Present

- Cut memory use in a market depth process from about **1.5 GB to 800 MB** under comparable trading workloads. I replaced a linked list with a sorted dictionary and a separate lookup dictionary, then benchmarked the change on about 20 datasets from live trading.
- Migrated market depth ingestion from RabbitMQ to Apache Kafka. Other services continued to use RabbitMQ for messaging.
- Co-designed event-driven trading microservices and introduced an Akka.NET actor to handle new trading strategies. I helped build five or more strategies, including market making for gold funds and fixed-income ETFs.
- Containerized services with Docker, deployed them to Kubernetes and configured Akka.Cluster to run there.
- Used xUnit and Akka.NET TestKit to automate Gherkin scenarios. I also helped instrument services with Prometheus and built Grafana dashboards for processing latency, message volume and order outcomes.

### JobVision — Backend Developer

March 2022 – January 2023

- Scaled the résumé submission endpoint from about **500 to 2,000–2,500 requests per second** in production. I staged submissions in MongoDB and used Hangfire to forward them asynchronously to the applicant tracking system.
- Reduced hiring dashboard load times by tuning EF Core queries and SQL Server stored procedures, deferring data loads and trimming response payloads.
- Automated interview scheduling with Google Meet or Zoom links and calendar invitations for candidates and interviewers.

### BRE Company — Backend Developer

February 2021 – March 2022

- Built a .NET ticketing system for **seven departments**. It routed tickets, recorded handoffs and tracked processing times.
- Replaced two weeks of manual work each quarter with on-demand reports for a team of 60–70 agents.
- Automated payment approvals and warehouse dispatch. The dispatch system tracked each shipment from waybill issuance through warehouse release.
- Developed business rules with TDD and xUnit and built CI/CD pipelines in Azure DevOps.

### Teverra — Frontend Developer, part-time

December 2023 – August 2024

I maintained GeoDeck, a React-based 3D visualization platform for the energy industry. I implemented HDF5-to-SEG-Y conversion, built charts for the resulting datasets and fixed rendering and data-loading issues. I also worked with AWS Lambda and Amazon S3.

## Technical skills

| Area | Technologies and practices |
| --- | --- |
| Backend | C#, .NET, ASP.NET Core, EF Core, REST APIs, OAuth, IdentityServer, Hangfire |
| Data and messaging | SQL, SQL Server, MongoDB, Apache Kafka, RabbitMQ |
| Distributed systems | Akka.NET, microservices, event-driven architecture, domain-driven design (DDD) |
| Observability | Elasticsearch, Prometheus, Grafana, Kibana |
| Cloud and delivery | AWS Lambda, Amazon S3, Docker, Kubernetes, Azure DevOps, CI/CD |
| Testing | Test-driven development (TDD), xUnit, Gherkin, Akka.NET TestKit, performance benchmarking |

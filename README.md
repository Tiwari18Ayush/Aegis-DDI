# Aegis-DDI

**Asynchronous Prescription Safety & Drug-Drug Interaction (DDI) Engine**

Aegis-DDI evaluates multi-drug prescriptions using a **two-speed hybrid architecture**:
1. **Synchronous Fast Path (~10 ms):** Queries a canonical, B-tree indexed PostgreSQL knowledge base to immediately flag known `CONTRAINDICATED` and `MAJOR` drug pairs.
2. **Asynchronous Deep-Analysis Path:** Enqueues complex multi-drug regimens or unrecognized medications onto a Redis-backed BullMQ queue for background Retrieval-Augmented Generation (RAG) and clinical reasoning via ChromaDB and BioMistral (Ollama).

---

## System Architecture

```text
                         +-----------------------+
                         |   Client / Frontend   |
                         +-----------+-----------+
                                     |
                   1. POST /api/v1/prescriptions/check
                                     v
+-------------------------------------------------------------------------+
|                        EXPRESS API (Gateway & MVC)                      |
|  Middlewares -> Routes -> Controllers -> DDI Service -> Repositories    |
+-------------------+---------------------------------+-------------------+
                    |                                 |
      2. Fast SQL Lookup (~10 ms)        3. Enqueue Deep Job (if needed)
                    v                                 v
+-----------------------------------+   +---------------------------------+
|            POSTGRESQL             |   |         REDIS + BULLMQ          |
| - drugs                           |   | - Persistent job queue          |
| - known_interactions (fast pairs) |   | - Retries & backoff tracking    |
| - prescriptions (status & report) |   +----------------+----------------+
+-------------------+---------------+                    |
                    ^                                    | 4. Pulls job
                    |                                    v
                    |                   +---------------------------------+
                    |                   |     BACKGROUND WORKER PROCESS   |
                    |                   |   (Separate Node.js Process)    |
                    |                   +----------------+----------------+
                    |                                    |
                    |                         5. RAG + Medical LLM
                    |                                    v
                    |                   +---------------------------------+
                    |                   |     AI & RETRIEVAL LAYER        |
                    |                   | - ChromaDB (clinical literature)|
                    |                   | - Ollama + BioMistral (LLM)     |
                    |                   +----------------+----------------+
                    |                                    |
                    +---- 6. Saves final AI report ------+
# Entity Relationship Diagram (ERD)

Berikut adalah relasi entitas utama pada database Skripizee.

```mermaid
erDiagram
    users ||--o{ theses : "owns"
    users ||--o{ sessions : "has"
    users ||--o{ notifications : "receives"
    users ||--o{ title_suggestions : "generates"

    theses ||--o{ chapters : "contains"
    theses ||--o{ proposals : "has"
    theses ||--o{ citations : "references"
    theses ||--o{ questionnaires : "uses"
    theses ||--o{ defense_sessions : "has_defense"
    theses ||--o{ revisions : "undergoes"

    chapters ||--o{ sections : "divided_into"

    defense_sessions ||--o{ defense_questions : "includes"

    users {
        String id PK
        String email UK
        String password
        String name
        String role
        String plan
    }

    theses {
        String id PK
        String userId FK
        String title
        String status
        Int progress
    }

    chapters {
        String id PK
        String thesisId FK
        Int number
        String title
        String content
        String status
    }

    proposals {
        String id PK
        String thesisId FK
        String background
        String problemStatement
    }
```

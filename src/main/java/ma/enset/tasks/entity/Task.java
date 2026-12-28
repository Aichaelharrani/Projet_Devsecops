package ma.enset.tasks.entity;
import jakarta.persistence.*;
@Entity
public class Task {
    public enum Status { TODO, DOING, DONE }
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false, length = 100) private String title;
    @Column(length = 500) private String description;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private Status status;
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public Status getStatus() { return status; }
    public void update(String title, String description, Status status) {
        this.title = title; this.description = description; this.status = status;
    }
}

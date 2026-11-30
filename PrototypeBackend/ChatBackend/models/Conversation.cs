namespace ChatBackend.Models;

public class Conversation
{
    public long Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string ModelId { get; set; } = string.Empty;
    public string CreatedAt { get; set; } = string.Empty;
    public string UpdatedAt { get; set; } = string.Empty;
    public string? Description { get; set; }

    
    public Conversation() { }

    public Conversation(long id, string title, string modelId, string createdAt, string updatedAt, string? description)
    {
        Id = id;
        Title = title;
        ModelId = modelId;
        CreatedAt = createdAt;
        UpdatedAt = updatedAt;
        Description = description;
    }
}
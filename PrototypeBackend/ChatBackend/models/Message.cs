namespace ChatBackend;
using ChatBackend.DTOs;



public class Message
{
    public long Id { get; set; }
    public int ConversationId { get; set; }
    public string ChatRole { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string CreatedAt { get; set; } = string.Empty;
   
    
    public Message() { }

    public Message(long id, int conversationId, string chatRole, string createdAt, string content)
    {
        Id = id;
        ChatRole = chatRole;
        ConversationId = conversationId;
        CreatedAt = createdAt;
        Content = content;
    }
}

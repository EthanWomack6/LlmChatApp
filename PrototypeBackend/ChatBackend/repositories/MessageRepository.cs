namespace ChatBackend.repositories;
using Dapper;
using ChatBackend.DTOs;
using Microsoft.Data.Sqlite;
using ChatBackend.Services;
using ChatBackend.Models;
using Microsoft.AspNetCore.Components;

public class MessageRepository
{


    private readonly DatabaseService _databaseService;

    public MessageRepository(DatabaseService databaseService)
    {
        _databaseService = databaseService;
    }

    //function space

    public async Task<List<Message>> GetMessagesAsync(int conversationId)
    {
        
        using var connection = _databaseService.CreateConnection();
        await connection.OpenAsync();

        string sql = "SELECT * FROM Messages WHERE ConversationId = @conversationId ORDER BY Id ASC;";

        var item = await connection.QueryAsync<Message>(
            sql, new { conversationId }
        );

        return item.ToList();
    }

    public async Task<int> SaveMessageAsync(int conversationId, string chatRole, string content)
    {
        
        using var connection = _databaseService.CreateConnection();
        await connection.OpenAsync();

        string sql = "INSERT INTO Messages (ConversationId, ChatRole, Content, CreatedAt) Values(@conversationId, @chatRole, @content, CURRENT_TIMESTAMP) RETURNING Id;";

        var request = new { conversationId, chatRole, content };

        var result = await connection.ExecuteScalarAsync<int>(sql, request);

        return result;

    }

}
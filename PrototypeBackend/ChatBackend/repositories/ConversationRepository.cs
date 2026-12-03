namespace ChatBackend.repositories;
using Dapper;
using ChatBackend.DTOs;
using Microsoft.Data.Sqlite;
using ChatBackend.Services;
using ChatBackend.Models;
using Microsoft.AspNetCore.Components;

public class ConversationRepository
{


    private readonly DatabaseService _databaseService;

    public ConversationRepository(DatabaseService databaseService)
    {
        _databaseService = databaseService;
    }

    //function space

    public async Task<List<Conversation>> GetAllAsync()
    {
        using var connection = _databaseService.CreateConnection();
        await connection.OpenAsync();


        string sql = "SELECT * FROM Conversations;";

        var item = await connection.QueryAsync<Conversation>(sql);

        return item.ToList();
    }

    public async Task<Conversation?> GetByIdAsync(int id)
    {
        using var connection = _databaseService.CreateConnection();
        await connection.OpenAsync();

        string sql = "SELECT * FROM Conversations WHERE Id = @id";

        var item = await connection.QuerySingleOrDefaultAsync<Conversation>(
            sql, new { id }
        );


        return item;
    }

    public async Task<int> CreateAsync(CreateConversationRequest Request)
    {

        using var connection = _databaseService.CreateConnection();
        await connection.OpenAsync();


        string sql = "INSERT INTO Conversations (Title, ModelId, Description, CreatedAt, UpdatedAt) VALUES (@Title, @ModelId, @Description, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) RETURNING Id;";
        var result = await connection.ExecuteScalarAsync<int>(sql, Request);


        return result;

    }

    //only updates title, description, modelid
    public async Task<bool> UpdateAsync(int id, UpdateConversationRequest Request)
    {
        using var connection = _databaseService.CreateConnection();
        await connection.OpenAsync();

        string sql = @"UPDATE Conversations SET Title = @Title, ModelId = @ModelId, Description = @Description, UpdatedAt = CURRENT_TIMESTAMP WHERE Id = @id;";

        var result = await connection.ExecuteAsync(sql, new
        {
            id,
            Request.Title,
            Request.ModelId,
            Request.Description
        });

        return result > 0;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        using var connection = _databaseService.CreateConnection();
        await connection.OpenAsync();

        string sql = "DELETE FROM Conversations WHERE Id = @id;";

        var result = await connection.ExecuteAsync(sql, new { id });

        return result > 0;
    }

    public async Task<bool> UpdateConversationName(int id, string title)
    {
        using var connection = _databaseService.CreateConnection();
        await connection.OpenAsync();

        string sql = "UPDATE Conversations SET Title = @title, UpdatedAt = CURRENT_TIMESTAMP WHERE Id = @id;";
        
        var result = await connection.ExecuteAsync(sql, new {id,title });

        //will be >0 if changes rows
        return result>0;

    }

}
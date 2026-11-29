namespace ChatBackend.Services; 
using ChatBackend.DTOs;
using Dapper;
using Microsoft.Data.Sqlite;
using Microsoft.Extensions.Configuration;

public class DatabaseService
{
    private readonly string _connectionString;


    public DatabaseService(IConfiguration configuration)
    {
        ArgumentNullException.ThrowIfNull(configuration);
        _connectionString = configuration.GetConnectionString("ChatDatabase")
            ?? throw new InvalidOperationException("The 'ChatDatabase' connection string is missing or null in configuration.");

    }


    public SqliteConnection CreateConnection()
    {   
        var connection = new SqliteConnection(_connectionString);

        return connection;
    }

}
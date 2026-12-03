using ChatBackend.Services;
using ChatBackend.DTOs;
using ChatBackend.repositories;
using Microsoft.AspNetCore.DataProtection.Repositories;


var builder = WebApplication.CreateBuilder(args);
//for chatservice
builder.Services.AddScoped<ChatService>();

//url for lmstudio 
string? baseUrl = builder.Configuration["LMStudio:BaseUrl"];
builder.Services.AddHttpClient<ApiService>(client =>
{
    client.BaseAddress = new Uri(baseUrl!);
});

//for database
builder.Services.AddSingleton<DatabaseService>();
builder.Services.AddScoped<ConversationRepository>();
builder.Services.AddScoped<MessageRepository>();

var app = builder.Build();
app.UseStaticFiles();


//routes
//health
app.MapGet("/", () => "ChatBackend is running!");

//get all conversations
app.MapGet("/api/conversations", async (ConversationRepository repository) =>
{

    //change to chatrepository logic
    var item = await repository.GetAllAsync();

    return Results.Ok(new
        {
            Response = item
        });

});

app.MapPatch("/api/conversations/{id}", async (ConversationRepository repository, int id, RenameConversationRequest request)=>
{

    if (string.IsNullOrWhiteSpace(request.Title))
    {
        return Results.BadRequest("Title cannot be empty.");
    }

    

    bool item = await repository.UpdateConversationName(id, request.Title);

    if (!item)
    {
        return Results.NotFound();
    }

    return Results.NoContent();
});

//get individual message history
app.MapGet("/api/conversations/{id}/messages", async ( MessageRepository repository, int id)=>
{
    
    var item = await repository.GetMessagesAsync(id);

    return Results.Ok(new
        {
            Response = item
        });
});

//get id
app.MapGet("/api/conversations/{id}", async (ConversationRepository repository, int id) =>
{

    //change to chatrepository logic
    var item = await repository.GetByIdAsync(id);

    return Results.Ok(new
        {
            Response = item
        });

});

//create new conversation
app.MapPost("/api/conversations", async (ConversationRepository repository, CreateConversationRequest request) =>
{
    var item = await repository.CreateAsync(request);

    return Results.Ok(new
        {
            Response = item
        });
});

//
app.MapPut("/api/conversations/{id}", async ( ConversationRepository repository, int id, UpdateConversationRequest request) =>
{
    bool result = await repository.UpdateAsync(id, request);

    return result ? Results.NoContent() : Results.NotFound();
});

app.MapDelete("/api/conversations/{id}", async ( ConversationRepository repository, int id) =>
{
    bool result = await repository.DeleteAsync(id);

    return result ? Results.NoContent() : Results.NotFound();
});

//change chatservice to have a dependency injected through apiservice, and call it instead of apiservice
app.MapPost(
    //chatmessage request is the deserialized json, chatService is the object created by the dependancy injection container
    "/api/chat/messages", async (ChatMessageRequest request, ChatService chatService, CancellationToken cancellationToken = default) =>
{
   
    ChatMessageResponse response = await chatService.ProcessMessageAsync(request, cancellationToken);

    return Results.Ok(new
        {
            Response = response
        });

});


app.MapGet("api/models", async (ApiService apiservice, CancellationToken cancellationToken = default)=>
{
    ModelResponse response = await apiservice.GetModelAsync(cancellationToken);
     List<string> ids = response.Data.Select(model => model.Id)
        .ToList();

    return Results.Ok(new
    {
        Models = ids

    });

});


app.MapPost("api/chat/completions", async (ApiService apiservice, IncomingMessage message, CancellationToken cancellationToken = default)=>
{   
    ChatCompletionResponse response = await apiservice.GetChatCompletionAsync(message, cancellationToken);

    List<string> chats = response.Choices.Select(model => model.Message.Content)
        .ToList();

    return Results.Ok(new
    {
        Response = chats
    });

});


app.Run();



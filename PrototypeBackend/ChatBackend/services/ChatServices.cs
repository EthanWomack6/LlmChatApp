//organizes class into a namespace for consistent access to its specific functions
namespace ChatBackend.Services;
using ChatBackend.DTOs;
using ChatBackend.repositories;

public class ChatService
{
    private readonly ApiService _apiService;
    private readonly ConversationRepository _conversation;
    private readonly MessageRepository _message;

    public ChatService(ApiService apiService, ConversationRepository conversation, MessageRepository message)
    {
        _apiService = apiService;
        _conversation = conversation;
        _message = message;
    }
    //the service function
    public async Task<ChatMessageResponse> ProcessMessageAsync(ChatMessageRequest request, CancellationToken cancellationToken)
    {           

            //add this to database dont need to save the message to return id atm
            var item = await _message.SaveMessageAsync(request.ConversationId, "user",request.Content);

            //need to extract entire message history, then pass it into response
            var history = await _message.GetMessagesAsync(request.ConversationId);

            //linq to take all content/chatrole , need not to save 
            var messages = history.Select(m =>
                new ChatCompletionMessage
                (
                    Content: m.Content,
                    Role: m.ChatRole
                )).ToList();

            //take incoming request (convo id, model, content) and turn into message (prompt(String), model(String))
            var message = new  IncomingMessage(
                Messages: messages,
                Model: request.Model
                
            );
            

            ChatCompletionResponse response = await _apiService.GetChatCompletionAsync(message, cancellationToken);

            

            List<string> chats = response.Choices
                .Select(model => model.Message.Content)
            .ToList();

            var answer = new ChatMessageResponse(
                Model: message.Model,
                ConversationId: request.ConversationId,
                Content: chats[0]
            );

            //save llm response
            item = await _message.SaveMessageAsync(request.ConversationId, "assistant", answer.Content);


            
        //put answer into database now
        return answer;
    }

}
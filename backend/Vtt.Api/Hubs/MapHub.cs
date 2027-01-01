using Microsoft.AspNetCore.SignalR;
using Vtt.Api.Contracts;

namespace Vtt.Api.Hubs
{
    public sealed class MapHub: Hub
    {
        public Task MoveToken(TokenMoveDto move)
        => Clients.Others.SendAsync("TokenMoved", move);
    }
}

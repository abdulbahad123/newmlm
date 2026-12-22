<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SupportTicket;
use App\Models\TicketMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SupportController extends Controller
{
    public function index(Request $request)
    {
        $tickets = SupportTicket::where('user_id', $request->user()->id)
            ->with('messages.sender:id,uid,username,role')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'counts' => [
                'Open' => $tickets->where('status', 'Open')->count(),
                'Pending' => $tickets->where('status', 'Pending')->count(),
                'Waiting' => $tickets->where('status', 'Waiting')->count(),
                'Closed' => $tickets->where('status', 'Closed')->count(),
            ],
            'latest' => $tickets->first(),
            'tickets' => $tickets,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:150'],
            'subject' => ['nullable', 'string', 'max:200'],
            'description' => ['required', 'string', 'min:5', 'max:3000'],
        ]);

        $ticket = DB::transaction(function () use ($request, $validated) {
            $ticket = SupportTicket::create([
                'user_id' => $request->user()->id,
                'ticket_number' => 'TKT-' . random_int(10000, 99999),
                'name' => $validated['name'],
                'email' => $validated['email'],
                'subject' => $validated['subject'] ?? 'Support Request',
                'description' => $validated['description'],
                'status' => 'Open',
            ]);

            TicketMessage::create([
                'ticket_id' => $ticket->id,
                'sender_id' => $request->user()->id,
                'sender_role' => 'user',
                'message' => $validated['description'],
            ]);

            return $ticket;
        });

        return response()->json([
            'message' => 'Support ticket created.',
            'ticket' => $ticket->load('messages.sender:id,uid,username,role'),
        ], 201);
    }

    public function reply(Request $request, int $id)
    {
        $validated = $request->validate([
            'message' => ['required', 'string', 'min:1', 'max:2000'],
        ]);

        $ticket = SupportTicket::where('user_id', $request->user()->id)->findOrFail($id);
        if ($ticket->status === 'Closed') {
            abort(422, 'Cannot reply to a closed ticket.');
        }

        $msg = TicketMessage::create([
            'ticket_id' => $ticket->id,
            'sender_id' => $request->user()->id,
            'sender_role' => 'user',
            'message' => $validated['message'],
        ]);

        $ticket->update(['status' => 'Waiting']);

        return response()->json([
            'message' => 'Reply sent.',
            'ticket_message' => $msg->load('sender:id,uid,username,role'),
        ], 201);
    }
}

<?php
namespace App\Http\Controllers;

use App\Models\Channel;
use Illuminate\Http\Request;

class ChannelController extends Controller {

    private function channelResponse(Channel $c): array {
        $data = [
            'id'            => $c->id,
            'channelId'     => $c->id,      // Explicit alias used in API calls
            'channelType'   => $c->channel_type,
            'channelName'   => $c->channel_name,
            'accountNumber' => $c->account_number,
            'accountName'   => $c->account_name,
            'isDefault'     => $c->is_default,
            'isActive'      => $c->is_active,
            'createdAt'     => $c->created_at,
        ];
        if ($c->channel_type === 'bank_account') {
            $data['bankName'] = $c->bank_name;
            $data['bankCode'] = $c->bank_code;
        }
        return $data;
    }

    public function index(Request $request) {
        $channels = Channel::where('user_id', $request->user()->id)
                           ->where('is_active', true)
                           ->orderBy('is_default', 'desc')
                           ->get();
        return response()->json($channels->map(fn($c) => $this->channelResponse($c)));
    }

    public function store(Request $request) {
        $data = $request->validate([
            'channelType'   => 'required|in:till,bank_account',
            'channelName'   => 'required|string|max:255',
            'accountNumber' => 'required|string|max:50',
            'accountName'   => 'required|string|max:255',
            'bankName'      => 'required_if:channelType,bank_account|nullable|string|max:255',
            'bankCode'      => 'nullable|string|max:20',
            'isDefault'     => 'boolean',
        ]);

        $userId = $request->user()->id;

        // First channel is always default; or if explicitly set
        $makeDefault = ($data['isDefault'] ?? false) || !Channel::where('user_id', $userId)->exists();

        if ($makeDefault) {
            Channel::where('user_id', $userId)->update(['is_default' => false]);
        }

        $channel = Channel::create([
            'user_id'        => $userId,
            'channel_type'   => $data['channelType'],
            'channel_name'   => $data['channelName'],
            'account_number' => $data['accountNumber'],
            'account_name'   => $data['accountName'],
            'bank_name'      => $data['bankName'] ?? null,
            'bank_code'      => $data['bankCode'] ?? null,
            'is_default'     => $makeDefault,
        ]);

        return response()->json($this->channelResponse($channel), 201);
    }

    public function update(Request $request, int $id) {
        $channel = Channel::where('id', $id)->where('user_id', $request->user()->id)->firstOrFail();

        $data = $request->validate([
            'channelType'   => 'required|in:till,bank_account',
            'channelName'   => 'required|string|max:255',
            'accountNumber' => 'required|string|max:50',
            'accountName'   => 'required|string|max:255',
            'bankName'      => 'required_if:channelType,bank_account|nullable|string|max:255',
            'bankCode'      => 'nullable|string|max:20',
            'isDefault'     => 'boolean',
        ]);

        if ($data['isDefault'] ?? false) {
            Channel::where('user_id', $request->user()->id)->update(['is_default' => false]);
        }

        $channel->update([
            'channel_type'   => $data['channelType'],
            'channel_name'   => $data['channelName'],
            'account_number' => $data['accountNumber'],
            'account_name'   => $data['accountName'],
            'bank_name'      => $data['bankName'] ?? null,
            'bank_code'      => $data['bankCode'] ?? null,
            'is_default'     => $data['isDefault'] ?? $channel->is_default,
        ]);

        return response()->json($this->channelResponse($channel->fresh()));
    }

    public function destroy(Request $request, int $id) {
        $channel = Channel::where('id', $id)->where('user_id', $request->user()->id)->firstOrFail();
        $channel->update(['is_active' => false]);
        return response()->json(['message' => 'Channel removed successfully']);
    }

    public function setDefault(Request $request, int $id) {
        $userId = $request->user()->id;
        $channel = Channel::where('id', $id)->where('user_id', $userId)->where('is_active', true)->firstOrFail();
        Channel::where('user_id', $userId)->update(['is_default' => false]);
        $channel->update(['is_default' => true]);
        return response()->json(['message' => 'Default channel updated']);
    }
}

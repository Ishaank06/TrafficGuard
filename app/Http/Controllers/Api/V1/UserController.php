<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = User::with('tenant')
            ->where('tenant_id', $request->user()->tenant_id);

        if ($request->has('role')) {
            $query->role($request->role);
        }
        if ($request->has('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('email', 'like', "%{$request->search}%");
            });
        }

        $users = $query->orderBy('name')->paginate($request->get('per_page', 15));

        return $this->paginated($users, 'Users retrieved');
    }

    public function store(Request $request)
    {
        $v = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'phone' => 'nullable|string|max:20',
            'role' => 'required|in:super_admin,city_admin,traffic_officer,public_user',
        ]);

        $user = User::create([
            'name' => $v['name'],
            'email' => $v['email'],
            'password' => Hash::make($v['password']),
            'phone' => $v['phone'] ?? null,
            'tenant_id' => $request->user()->tenant_id,
        ]);

        $user->assignRole($v['role']);

        return $this->success(new UserResource($user), 'User created', 201);
    }

    public function update(Request $request, User $user)
    {
        $v = $request->validate([
            'name' => 'sometimes|string|max:255',
            'phone' => 'nullable|string|max:20',
            'is_active' => 'sometimes|boolean',
            'role' => 'sometimes|in:super_admin,city_admin,traffic_officer,public_user',
        ]);

        if (isset($v['role'])) {
            $user->syncRoles([$v['role']]);
            unset($v['role']);
        }

        $user->update($v);

        return $this->success(new UserResource($user), 'User updated');
    }

    public function destroy(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) {
            return $this->error('Cannot delete yourself', 400);
        }
        $user->delete();
        return $this->success(null, 'User deleted');
    }
}

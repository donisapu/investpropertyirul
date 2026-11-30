<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\CompleteProfileRequest;
use App\Support\AfterSignIn;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

/** Name and WhatsApp number, asked once before a member can book or bid. */
class CompleteProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Auth/CompleteProfile', [
            'profile' => $user->only('name', 'phone', 'mother_name', 'gender', 'marital_status', 'birth_date'),
            'genders' => CompleteProfileRequest::options(CompleteProfileRequest::GENDERS),
            'maritalStatuses' => CompleteProfileRequest::options(CompleteProfileRequest::MARITAL_STATUSES),
        ]);
    }

    public function update(CompleteProfileRequest $request): HttpResponse
    {
        $request->user()->forceFill($request->validated())->save();

        return AfterSignIn::redirect($request->user());
    }
}

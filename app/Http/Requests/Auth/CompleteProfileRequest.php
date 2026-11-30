<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CompleteProfileRequest extends FormRequest
{
    public const GENDERS = ['male' => 'Laki-laki', 'female' => 'Perempuan'];

    public const MARITAL_STATUSES = ['unmarried' => 'Belum menikah', 'married' => 'Menikah'];

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'regex:/^\+?\d{8,15}$/'],
            'mother_name' => ['nullable', 'string', 'max:255'],
            'gender' => ['nullable', Rule::in(array_keys(self::GENDERS))],
            'marital_status' => ['nullable', Rule::in(array_keys(self::MARITAL_STATUSES))],
            'birth_date' => ['nullable', 'date', 'before:today'],
        ];
    }

    /** Accept "0812 3456-7890" as typed on a phone keyboard. */
    protected function prepareForValidation(): void
    {
        $this->merge(['phone' => preg_replace('/[\s\-().]/', '', (string) $this->input('phone'))]);
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Masukkan nama lengkap sesuai KTP.',
            'phone.required' => 'Masukkan nomor WhatsApp.',
            'phone.regex' => 'Nomor WhatsApp 8–15 angka, contoh 081234567890.',
            'gender.in' => 'Pilih jenis kelamin dari daftar.',
            'marital_status.in' => 'Pilih status pernikahan dari daftar.',
            'birth_date.date' => 'Tanggal lahir belum benar.',
            'birth_date.before' => 'Tanggal lahir harus sebelum hari ini.',
        ];
    }

    /** @return array<int, array{value: string, label: string}> */
    public static function options(array $map): array
    {
        return array_map(fn ($value, $label) => ['value' => $value, 'label' => $label], array_keys($map), $map);
    }
}

<?php

use Inertia\Testing\AssertableInertia as Assert;

/* Payment providers check that the site shows a refund policy and how to reach the company. */
beforeEach(function () {
    $this->withoutVite();
});

it('shows the refund policy page', function () {
    $this->get('/kebijakan-refund')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('RefundPolicy'));
});

it('shows the contact page with the shared settings', function () {
    $this->get('/kontak')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Contact')->has('settings'));
});

it('shows the terms and privacy pages', function (string $url, string $component) {
    $this->get($url)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component($component));
})->with([
    ['/terms', 'TermAndConditions'],
    ['/privacy', 'PrivacyPolicy'],
]);

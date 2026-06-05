<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\Organisation;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WelcomeOrgAdminMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public Organisation $organisation,
        public string $buyerUrl,
        public string $adminUrl,
        public string $password,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Welcome to Caterflow: You have been assigned as Admin for {$this->organisation->name}",
        );
    }

    public function content(): Content
    {
        return new Content(
            html: 'emails.welcome-org-admin',
        );
    }
}

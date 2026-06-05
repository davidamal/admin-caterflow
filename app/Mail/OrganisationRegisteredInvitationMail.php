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

class OrganisationRegisteredInvitationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public Organisation $organisation,
        public string $registrationUrl,
        public string $privacyPolicyUrl,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "You’ve Been Invited to Join Caterflow Supplier Portal",
        );
    }

    public function content(): Content
    {
        return new Content(
            html: 'emails.organisation-registered-invitation',
            text: 'emails.organisation-registered-invitation-text',
        );
    }
}

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>You’ve Been Invited to Join Caterflow Supplier Portal</title>
</head>
<body style="margin: 0; padding: 40px; font-family: Arial, sans-serif; background-color: #ffffff; color: #333333; line-height: 1.5;">

    <div style="max-width: 650px; margin: 0 auto;">

        <p style="margin-bottom: 20px;">
            Hi {{$name}},
        </p>
        <p style="margin-bottom: 20px;">
            You’ve been invited to join the Caterflow Supplier Portal.
        </p>

        <p style="margin-bottom: 20px;">
            Caterflow helps suppliers collaborate with catering businesses and manage operational activity in one central place. Using the Supplier Portal, you can:
        </p>
        <ul>
            <li>Manage products and pricing</li>
            <li>Update availability and stock information</li>
            <li>Receive and track orders</li>
            <li>Access operational notifications and updates</li>
            <li>Maintain supplier information in real time</li>
        </ul>

        <p style="margin-bottom: 20px;">
            To activate your account and complete your registration, please click the link below:
        </p>
        <p style="margin-bottom:20px;">
            <a href="{{ $registrationUrl }}" style="color: #0066cc; text-decoration: underline;">
                Activate Supplier Account
            </a>
        </p>
        <p style="margin-bottom:20px;">
            If the button above does not work, please use the link below:
        </p>
        <p style="margin-bottom:20px;">
            <a href="{{ $registrationUrl }}" style="color: #0066cc; text-decoration: underline;">
                {{ $registrationUrl }}
            </a>
        </p>
        <p>
            If you were not expecting this invitation, you can safely ignore this email.
        </p>
        <p style="margin-bottom:20px;">
            For support or assistance, please contact: <a href="mailto:support@radishcaterflow.com">support@radishcaterflow.com</a>
        </p>        
        <p style="margin-bottom: 20px;">
           Kind regards,
        </p>
        <p>
            The Caterflow Team
        </p>
    </div>

</body>
</html>

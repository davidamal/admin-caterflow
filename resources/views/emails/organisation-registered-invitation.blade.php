<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>You're Invited to Caterflow</title>
</head>
<body style="margin: 0; padding: 40px; font-family: Arial, sans-serif; background-color: #ffffff; color: #333333; line-height: 1.5;">

    <div style="max-width: 650px; margin: 0 auto;">

        <p style="margin-bottom: 20px;">
            You are receiving this email because you have been invited to use our e-procurement system.
        </p>

        <p style="margin-bottom: 20px;">
            Your organisation <strong>{{ $organisation->name }}</strong> has been registered.
        </p>

        <p style="margin-bottom: 20px;">
            If you think you have received this email in error, please ignore it, otherwise
            <a href="{{ $registrationUrl }}" style="color: #0066cc; text-decoration: underline;">click here</a>
            to proceed with your registration and verify your account.
        </p>

        <p style="margin-bottom: 30px;">
            We take your privacy seriously and are committed to protecting and safeguarding your personal data.
            Please see our <a href="{{ $privacyPolicyUrl }}" style="color: #0066cc; text-decoration: underline;">privacy policy</a> for details.
        </p>

        <p style="margin-bottom: 20px;">
            Kind regards,
        </p>

        <div style="margin-bottom: 40px;">
            <span style="font-size: 24px; font-weight: bold; color: #C20F2F; font-style: italic;">Caterflow</span>
        </div>

        <hr style="border: none; border-top: 1px solid #eeeeee; margin: 40px 0 20px;">

        <p style="font-size: 10px; color: #888888; font-family: sans-serif; line-height: 1.4;">
            Please note - the information transmitted is intended only for the person or entity to which it is addressed and may contain confidential and/or privileged material. Any review, retransmission, dissemination or other use of, or taking of any action in reliance upon, this information by persons or entities other than the intended recipient is prohibited. If you received this in error, please contact the sender and delete the material from any computer. If you would like to stop receiving emails from us, please contact your system administrator.
        </p>

    </div>

</body>
</html>

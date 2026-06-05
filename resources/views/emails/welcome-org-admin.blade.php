<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Caterflow</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #1e293b; margin: 0; padding: 0; background-color: #f1f5f9; }
        .wrapper { width: 100%; table-layout: fixed; background-color: #f1f5f9; padding-bottom: 40px; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; margin-top: 40px; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        .header { background-color: #002a4a; padding: 30px; text-align: center; }
        .header img { height: 40px; }
        .content { padding: 40px; }
        .footer { background-color: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
        .h1 { font-size: 24px; color: #0f172a; margin-top: 0; margin-bottom: 20px; font-weight: 700; }
        .p { margin-bottom: 20px; font-size: 16px; color: #334155; }
        .credentials { background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 25px; border-radius: 6px; margin: 30px 0; }
        .credentials-title { font-size: 14px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 15px; display: block; }
        .credential-item { margin-bottom: 10px; font-size: 15px; }
        .credential-label { font-weight: 600; color: #475569; width: 80px; display: inline-block; }
        .credential-value { font-family: 'Courier New', Courier, monospace; color: #0f172a; font-weight: 700; }
        .portal-grid { margin-top: 30px; }
        .portal-card { border: 1px solid #e2e8f0; padding: 20px; border-radius: 6px; margin-bottom: 15px; }
        .portal-name { font-weight: 700; color: #C20F2F; margin-bottom: 8px; font-size: 16px; }
        .portal-desc { font-size: 14px; color: #64748b; margin-bottom: 15px; }
        .btn { display: inline-block; padding: 10px 20px; background-color: #C20F2F; color: #ffffff !important; text-decoration: none; border-radius: 4px; font-weight: 600; font-size: 14px; }
        .signature { margin-top: 40px; font-size: 15px; }
        .signature-name { font-weight: 700; color: #002a4a; font-style: italic; font-size: 20px; }
    </style>
</head>
<body>
    <div class="wrapper">
        <div class="container">
            <div class="header">
                <img src="{{ $message->embed(public_path('images/logo-light.png')) }}" alt="Caterflow">
            </div>
            <div class="content">
                <h1 class="h1">Welcome to Caterflow, {{ $user->first_name }}!</h1>
                <p class="p">
                    Your organisation, <strong>{{ $organisation->name }}</strong>, has been successfully registered on the Caterflow platform. 
                    You have been assigned as the <strong>Administrative Lead</strong> for this account.
                </p>

                <div class="credentials">
                    <span class="credentials-title">Your Access Credentials</span>
                    <div class="credential-item">
                        <span class="credential-label">Email:</span>
                        <span class="credential-value">{{ $user->email }}</span>
                    </div>
                    <div class="credential-item">
                        <span class="credential-label">Password:</span>
                        <span class="credential-value">{{ $password }}</span>
                    </div>
                    <p style="font-size: 12px; color: #94a3b8; margin-top: 15px; margin-bottom: 0;">
                        * For security reasons, we recommend changing your password after your first login.
                    </p>
                </div>

                <p class="p">You can use these credentials to access both of our specialized portals:</p>

                <div class="portal-grid">
                    <div class="portal-card">
                        <div class="portal-name">Admin Portal (Management)</div>
                        <div class="portal-desc">Manage products, connections, approvals, and buying lists for your entire organisation.</div>
                        <a href="{{ $adminUrl }}" class="btn">Access Admin Portal</a>
                    </div>
                    <div class="portal-card">
                        <div class="portal-name">Buyer Portal (Operations)</div>
                        <div class="portal-desc">Place orders, manage recipes, and view stock levels for your specific locations.</div>
                        <a href="{{ $buyerUrl }}" class="btn">Access Buyer Portal</a>
                    </div>
                </div>

                <div class="signature">
                    Kind regards,<br>
                    <span class="signature-name">Caterflow Team</span>
                </div>
            </div>
            <div class="footer">
                &copy; {{ date('Y') }} Caterflow. All rights reserved.<br>
                This is an automated message, please do not reply directly to this email.
            </div>
        </div>
    </div>
</body>
</html>

# Teacher access and scheduled expiry

## Configuration

The preview uses AWS Amplify Gen 3 email and password sign-in with email verification. The account controls its classes from any browser after sign-in. The server holds the publishable key configuration and sets the backend session cookie with HTTP-only, Secure on HTTPS and SameSite Lax. The app does not persist a teacher password in browser storage. Student invites stay in the URL fragment. Keep the teacher room list and QR out of public recordings.

The two preview database tables have no browser grants by design. Service-side operations use the managed role. Opening a class serializes concurrent creates, checks the three-class limit and stores its invitation for the owner. No teacher email or student names enter the classroom rows. The teacher identity is a stable account digest. Hosted login never uses the local demo path.

## Expiry

The EventBridge rule **GalatPreviewExpiry** in **us-east-1** targets the matching API destination by HTTPS POST. The connection uses an API key header matched to the Amplify preview secret GU_EXPIRY_KEY. The execution role **GalatPreviewExpiryInvoke** trusts EventBridge for this account and rule. Its inline policy grants only events:InvokeApiDestination on this one destination. The target has no room identifier or cutoff parameter. The service-managed connection and role, invocations and the app can consume AWS resources. No production schedule was configured.

The rule is scheduled for minute 13 of 05, 11, 17 and 23 UTC. It can retry failed deliveries up to six times over one hour. A run calls gu_expire() using the database clock. It skips locked rooms until a later sweep and relies on the existing foreign key cascade. It does not touch teacher accounts. Expired access is blocked regardless of sweep timing. In addition, gu_dispatch sweeps on room activity. Local PGlite runs the same migrations and starts a minute timer on its first request.

## Check operation

From the project directory with the authorized AWS profile in us-east-1, use these read-only commands. Keep their output private.

```sh
aws events describe-rule --name GalatPreviewExpiry --query '[State,ScheduleExpression]'
aws events describe-api-destination --name GalatPreviewExpiry --query '[ApiDestinationState,HttpMethod,InvocationEndpoint]'
aws events list-targets-by-rule --rule GalatPreviewExpiry --query 'Targets[].Id'
aws amplifygen3 logs get --log-type runtime --env preview --since 7h
aws amplifygen3 db query --env preview 'select count(*) as overdue from public.gu_rooms where expires < now() - interval $$7 hours$$'
```

Check for the log message “Classroom expiry sweep completed” and investigate missing runs or overdue rows. Check EventBridge FailedInvocations, the target URL and connection, role permissions, backend readiness and server logs. A new preview URL requires a matching API destination. Keep the key private and rotate the connection and preview secret together, then deploy the preview so the change takes effect. Never use the preview key for production.

The two scripts under ops document the one-time setup. Do not rerun them on this configured account. They create resources and require an explicit decision for a new environment. When retiring the preview, include the rule, target, role, destination, connection and app variable in the retirement review. No schedule runs in the offline HTML edition.

"""Wire a single scheduled rule to the preview's authenticated expiry endpoint."""
import json,subprocess,sys,time,re
from datetime import datetime,timedelta,timezone
def call(service,op,*args):
    r=subprocess.run(['aws',service,op,*args,'--region','us-east-1','--output','json'],capture_output=True,text=True)
    if r.returncode:
        print(op,re.sub(r'\d{12}','[account]',r.stderr)[-350:])
        sys.exit(1)
    return json.loads(r.stdout or '{}')
def events(op,*args):return call('events',op,*args)
def iam(op,*args):return call('iam',op,*args)
name='GalatPreviewExpiry'
role=name+'Invoke'
url='https://preview-wyu3--galat-universe.amplify.app/api/maintenance/expire'
if __name__=='__main__':
    if sys.argv[1:]!=['--initialize-preview']:sys.exit('Requires --initialize-preview, for the confirmed preview URL only.')
    connection=events('describe-connection','--name',name)
    assert connection['ConnectionState']=='AUTHORIZED'
    assert not events('list-rules','--name-prefix',name)['Rules']
    assert not events('list-api-destinations','--name-prefix',name)['ApiDestinations']
    dest=events('create-api-destination','--name',name,'--connection-arn',connection['ConnectionArn'],
      '--invocation-endpoint',url,'--http-method','POST','--invocation-rate-limit-per-second','1')['ApiDestinationArn']
    start=datetime.now(timezone.utc)+timedelta(minutes=4,seconds=30)
    cron=f'cron({start.minute} {start.hour%6}/6 * * ? *)'
    rule=events('put-rule','--name',name,'--schedule-expression',cron,'--state','DISABLED',
      '--description','Galat Universe preview. Sweep expired rooms and cascading votes every six hours.')['RuleArn']
    print('Rule prepared',cron,'UTC. First run',start.strftime('%H:%M'),flush=True)
    trust={'Version':'2012-10-17','Statement':[{'Effect':'Allow','Principal':{'Service':'events.amazonaws.com'},'Action':'sts:AssumeRole',
        'Condition':{'ArnEquals':{'aws:SourceArn':rule},'StringEquals':{'aws:SourceAccount':rule.split(':')[4]}}}]}
    rolearn=iam('create-role','--role-name',role,'--assume-role-policy-document',json.dumps(trust))['Role']['Arn']
    grant={'Version':'2012-10-17','Statement':[{'Effect':'Allow','Action':'events:InvokeApiDestination','Resource':dest}]}
    iam('put-role-policy','--role-name',role,'--policy-name','InvokeExpiryOnly','--policy-document',json.dumps(grant))
    target={'Id':'ExpireClassrooms','Arn':dest,'RoleArn':rolearn,'Input':'{}','RetryPolicy':{'MaximumEventAgeInSeconds':3600,'MaximumRetryAttempts':6}}
    time.sleep(12)
    assert events('put-targets','--rule',name,'--targets',json.dumps([target]))['FailedEntryCount']==0
    assert events('describe-api-destination','--name',name)['ApiDestinationState']=='ACTIVE'
    events('enable-rule','--name',name)
    print('Enabled',name)

"""One-time setup for the preview. Run only from the project directory."""
import json,secrets,subprocess,sys,tempfile,os
def aws(args,stdin=None):
    r=subprocess.run(['aws',*args,'--region','us-east-1'],capture_output=True,input=stdin,text=True)
    if r.returncode:
        import re
        codes=re.findall(r'\(([A-Za-z.]+)\)',r.stderr)
        sys.exit('AWS operation failed: '+' '.join(args[:2])+' '+str(codes)+' status '+str(r.returncode))
    return r.stdout
if __name__=='__main__':
    if not sys.argv[1:]==['--initialize-preview']:sys.exit('Requires --initialize-preview. Never use this script to rotate an existing connection.')
    if 'GU_EXPIRY_KEY' in aws(['amplifygen3','var','list','--env','preview','--app','galat-universe','--output','json']):sys.exit('Key already exists')
    if json.loads(aws(['events','list-connections','--name-prefix','GalatPreviewExpiry','--output','json']))['Connections']:sys.exit('Connection already exists')
    secret=secrets.token_urlsafe(40)
    params={'Name':'GalatPreviewExpiry','AuthorizationType':'API_KEY','AuthParameters':{'ApiKeyAuthParameters':{'ApiKeyName':'x-gu-expiry','ApiKeyValue':secret}}}
    os.makedirs('.secrets',mode=0o700,exist_ok=True)
    with tempfile.NamedTemporaryFile('w',dir='.secrets') as f:
        json.dump(params,f)
        f.flush()
        aws(['events','create-connection','--cli-input-json','file://'+os.path.abspath(f.name)])
    print('Created EventBridge connection',flush=True)
    aws(['amplifygen3','var','set','GU_EXPIRY_KEY','--secret','--app','galat-universe','-e','preview'],secret)
    print('Set private preview variable')

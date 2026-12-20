import sys, os, base64
sys.path.insert(0,'/home/hatch/workspace/custom-connectors/custom.github-token/bin')
from github_api import call
repo='Saeed-20/historia'
dist='/home/hatch/workspace/projects/historia/frontend/dist'
tree=[]
for root,dirs,files in os.walk(dist):
    for f in files:
        full=os.path.join(root,f); rel=os.path.relpath(full,dist)
        s,d=call('POST',f'/repos/{repo}/git/blobs',{'content':base64.b64encode(open(full,'rb').read()).decode(),'encoding':'base64'})
        assert s==201,(rel,s,d)
        tree.append({'path':rel,'mode':'100644','type':'blob','sha':d['sha']}); print('blob',rel)
s,d=call('POST',f'/repos/{repo}/git/trees',{'tree':tree}); assert s==201,(s,d); tree_sha=d['sha']
s,d=call('GET',f'/repos/{repo}/git/ref/heads/gh-pages')
parents=[d['object']['sha']] if s==200 else []
s,d=call('POST',f'/repos/{repo}/git/commits',{'message':'Deploy Historia frontend','tree':tree_sha,'parents':parents})
assert s==201,(s,d); commit=d['sha']; print('commit',commit)
if parents:
    s,d=call('PATCH',f'/repos/{repo}/git/refs/heads/gh-pages',{'sha':commit,'force':True})
else:
    s,d=call('POST',f'/repos/{repo}/git/refs',{'ref':'refs/heads/gh-pages','sha':commit})
print('ref',s)

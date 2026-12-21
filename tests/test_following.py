import unittest,json
from datetime import datetime,timezone
from aibrief.following import collect

class Following(unittest.TestCase):
    def test_identity_and_privacy(self):
        calls=[]
        now=datetime(2026,12,20,20,tzinfo=timezone.utc)
        def run(args,timeout):
            calls.append(args[1])
            return {'returncode':0,'stdout':json.dumps({'data':{'user':{'username':who}} if args[1]=='whoami' else
                [{'author':{'screenName':'example'},'id':'2134728543477088696','text':'PRIVATE'}]*2})}
        def summarize(title,body):
            self.assertNotIn('PRIVATE',body)
            return '', 'أعلن المطور إصدار نموذج تجريبي للقراءة باللغة العربية', 'groq'
        who='other'
        self.assertEqual(collect(run,summarize,now)['state'],'identity')
        self.assertEqual(calls,['whoami'])
        who='1aibrief'
        self.assertFalse(collect(run,summarize,now,lambda *args:'')['items'])
        data=collect(run,summarize,now,lambda *args:'New Arabic OCR model available for tests')
        self.assertEqual(len(data['items']),1)
        self.assertNotIn('PRIVATE',json.dumps(data))
        self.assertFalse(collect(run,lambda *args:('','English','groq'),now,lambda *args:'New OCR model for testing')['items'])

    def test_unavailable_account_is_not_mismatch(self):
        now=datetime.now(timezone.utc)
        def run(args,timeout):
            self.assertEqual(args[1],'whoami')
            return {'returncode':1,'stderr':'private diagnostic','stdout':''}
        result=collect(run,None,now)
        self.assertEqual(result['state'],'reader_unavailable')
        self.assertNotIn('private',str(result))

    def test_reader_errors(self):
        now=datetime.now(timezone.utc)
        for code,state in [('not_authenticated','reauth'),('rate_limited','rate_limited')]:
            def run(args,timeout):
                self.assertEqual(args[1],'whoami')
                return {'returncode':1,'stdout':json.dumps({'error':{'code':code}})}
            self.assertEqual(collect(run,None,now)['state'],state)

    def test_profile_probe_never_bypasses_identity(self):
        from unittest.mock import patch
        now=datetime.now(timezone.utc)
        def run(args,timeout):
            if args[1]=='whoami':
                return {'returncode':1,'stdout':'{"error":{"code":"api_error"}}'}
            self.assertEqual(args[1],'feed')
            return {'returncode':0,'stdout':'[]'}
        for name,state in [('other','identity'),('1aibrief','empty'),('','reader_unavailable')]:
            with patch('aibrief.following.session_profile',return_value={'screen_name':name}):
                self.assertEqual(collect(run,None,now)['state'],state)

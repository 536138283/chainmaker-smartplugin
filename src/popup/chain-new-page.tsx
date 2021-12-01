import React, { useEffect } from 'react';
import { Form, Switch } from 'tea-component';

function ChainNewPage() {
  return <div>
    <Form.Title>布局选项</Form.Title>
    <Form>
      <Form.Item label="隐藏 Label">
        <Switch
          value={true}
        />
      </Form.Item>
    </Form>
  </div>;
}

export default ChainNewPage;

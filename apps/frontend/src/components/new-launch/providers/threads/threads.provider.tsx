'use client';

import {
  PostComment,
  withProvider,
} from '@gitroom/frontend/components/new-launch/providers/high.order.provider';
import { ThreadFinisher } from '@gitroom/frontend/components/new-launch/finisher/thread.finisher';
import { useSettings } from '@gitroom/frontend/components/launches/helpers/use.values';
import { useAdditionalSetting } from '@gitroom/frontend/components/launches/helpers/use.integration';
import { AI_LABEL_SETTING_TITLE } from '@gitroom/nestjs-libraries/integrations/social/social.integrations.interface';
import { Checkbox } from '@gitroom/react/form/checkbox';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
import { ThreadsDto } from '@gitroom/nestjs-libraries/dtos/posts/providers-settings/threads.dto';
const SettingsComponent = () => {
  const t = useT();
  const { register } = useSettings();
  const aiLabelDefault = useAdditionalSetting(AI_LABEL_SETTING_TITLE);
  return (
    <>
      <div className="mb-[18px]">
        <Checkbox
          {...register('is_made_with_ai', {
            value: !!aiLabelDefault,
          })}
          label={t('ai_generated_content', 'AI-generated content')}
        />
      </div>
      <ThreadFinisher />
    </>
  );
};

export default withProvider({
  postComment: PostComment.POST,
  minimumCharacters: [],
  SettingsComponent: SettingsComponent,
  CustomPreviewComponent: undefined,
  dto: ThreadsDto,
  maximumCharacters: 500,
});

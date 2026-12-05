import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { useRecordIndexContextOrThrow } from '@/object-record/record-index/contexts/RecordIndexContext';
import { RecordTableWidgetContext } from '@/object-record/record-table-widget/contexts/RecordTableWidgetContext';
import { useListenToEventsForQuery } from '@/sse-db-event/hooks/useListenToEventsForQuery';
import { useContext, useMemo } from 'react';

const RelationPathObjectSubscriptionEffect = ({
  objectNameSingular,
  queryId,
}: {
  objectNameSingular: string;
  queryId: string;
}) => {
  const operationSignature = useMemo(
    () => ({
      objectNameSingular,
      variables: { filter: {} },
    }),
    [objectNameSingular],
  );
  useListenToEventsForQuery({ queryId, operationSignature });
  return null;
};

export const FieldWidgetRelationPathSubscriptions = () => {
  const objectMetadataIds = useContext(
    RecordTableWidgetContext,
  )?.relationPathObjectMetadataIds;
  const { objectMetadataItems } = useObjectMetadataItems();
  const { recordIndexId } = useRecordIndexContextOrThrow();

  return (
    <>
      {objectMetadataItems
        .filter((object) => objectMetadataIds?.includes(object.id))
        .map((object) => (
          <RelationPathObjectSubscriptionEffect
            key={object.id}
            objectNameSingular={object.nameSingular}
            queryId={`relation-path-${recordIndexId}-${object.id}`}
          />
        ))}
    </>
  );
};

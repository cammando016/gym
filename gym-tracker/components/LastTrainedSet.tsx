import { useAuth, useRequiredUser } from '@/contexts/AuthContext';
import workoutStyles from '@/styles/workouts';
import { LoggedWorkoutSet } from '@/types/workouts';
import { View, Text, Image } from 'react-native';
import layoutStyles from '../styles/layoutStyles'

interface Props {
    lastTrainedSet?: LoggedWorkoutSet,
    activeSetIndex: number,
    allSets: boolean,
}

export default function LastTrainedSet(props: Props) {
    const user = useRequiredUser();
    return (
        <View style={[layoutStyles.rowFlex]}>
            {
                props.lastTrainedSet === undefined ? (
                    <View><Text>No matching set from past workout </Text></View>
                ) : (
                    <View>
                        <View>
                            <View style={[layoutStyles.rowFlex]}>
                                {
                                    props.allSets ? 
                                    <Text>Set {props.activeSetIndex + 1} Type: {props.lastTrainedSet.setType} </Text>
                                    :
                                    <Text>Last {props.lastTrainedSet.setType} Set {props.activeSetIndex + 1} </Text>
                                }
                                {
                                    user?.weightUnit === 'kg' ?
                                    <Text>{props.lastTrainedSet.weight} KGs</Text>
                                    :
                                    <Text>{Math.round(Number(props.lastTrainedSet.weight) / 0.45359237)} LBs</Text>
                                }
                            </View>
                            {props.lastTrainedSet.isUnilateral ? (
                                <View>
                                    <View style={[layoutStyles.rowFlex]}>
                                        <Text>L:</Text>
                                        {/* Always show full reps even if 0 */}
                                        <Text>Full Reps: {props.lastTrainedSet.reps.left.fullReps}</Text>
                                        {/* Only show partial or assisted reps if any logged */}
                                        {/* Show partial or assisted reps for both sides, if either side has any logged */}
                                        { (!!props.lastTrainedSet.reps.left.partialReps || !!props.lastTrainedSet.reps.right.partialReps) &&
                                            <Text>Partials: {props.lastTrainedSet.reps.left.partialReps}</Text>
                                        }
                                        { (!!props.lastTrainedSet.reps.left.assistedReps || !!props.lastTrainedSet.reps.right.assistedReps) &&
                                            <Text>Assisted: {props.lastTrainedSet.reps.left.assistedReps}</Text>
                                        }
                                        { (!!props.lastTrainedSet.reps.left.rpe) &&
                                            <Text>RPE: {props.lastTrainedSet.reps.left.rpe}</Text>
                                        }
                                        { (!!props.lastTrainedSet.reps.left.rir) &&
                                            <Text>RiR: {props.lastTrainedSet.reps.left.rir}</Text>
                                        }
                                    </View>
                                    <View>
                                        <Text>R:</Text>
                                        {/* Always show full reps even if 0 */}
                                        <Text>Full Reps: {props.lastTrainedSet.reps.right.fullReps}</Text>
                                        {/* Only show partial or assisted reps if any logged */}
                                        {/* Show partial or assisted reps for both sides, if either side has any logged */}
                                        { (!!props.lastTrainedSet.reps.left.partialReps || !!props.lastTrainedSet.reps.right.partialReps) &&
                                            <Text>Partials: {props.lastTrainedSet.reps.right.partialReps}</Text>
                                        }
                                        { (!!props.lastTrainedSet.reps.left.assistedReps || !!props.lastTrainedSet.reps.right.assistedReps) &&
                                            <Text>Assisted: {props.lastTrainedSet.reps.right.assistedReps}</Text>
                                        }
                                        { (!!props.lastTrainedSet.reps.right.rpe) &&
                                            <Text>RPE: {props.lastTrainedSet.reps.right.rpe}</Text>
                                        }
                                        { (!!props.lastTrainedSet.reps.right.rir) &&
                                            <Text>RiR: {props.lastTrainedSet.reps.right.rir}</Text>
                                        }
                                    </View>
                                </View>
                            ) : (
                                <View style={[layoutStyles.rowFlex]}>
                                    {/* Always show full reps even if 0 */}
                                    <Text>Full Reps: {props.lastTrainedSet.reps.fullReps} </Text>
                                    {/* Only show partial or assisted if any logged */}
                                    { (!!props.lastTrainedSet.reps.partialReps) && <Text>Partials: {props.lastTrainedSet.reps.partialReps} </Text> }
                                    { (!!props.lastTrainedSet.reps.assistedReps) && <Text>Assisted: {props.lastTrainedSet.reps.assistedReps} </Text> }
                                    { (!!props.lastTrainedSet.reps.rpe) && <Text>RPE: {props.lastTrainedSet.reps.rpe}</Text>}
                                    { (!!props.lastTrainedSet.reps.rir) && <Text>RiR: {props.lastTrainedSet.reps.rir}</Text>}
                                </View>
                            )}
                            { props.lastTrainedSet.setNotes && <Text>Notes: {props.lastTrainedSet.setNotes}</Text> }
                        </View>
                        { 
                            (props.lastTrainedSet.usedBelt || props.lastTrainedSet.usedStraps) &&
                                <View style={[layoutStyles.rowFlex, {justifyContent: 'flex-end'}]}>
                                    { props.lastTrainedSet.usedStraps && 
                                        <Image
                                            source={require('../assets/images/strapsGreen.png')}
                                            borderRadius={2}
                                            style={[workoutStyles.setModifier ,workoutStyles.trueSetModifier]}
                                        />
                                    }
                                    { props.lastTrainedSet.usedBelt && 
                                        <Image 
                                            source={require('../assets/images/liftingBeltGreen.png')}
                                            borderRadius={2}
                                            style={[workoutStyles.setModifier ,workoutStyles.trueSetModifier]}
                                        />
                                    }
                                </View>
                        }
                    </View>
                )
            }
        </View>
    )
}
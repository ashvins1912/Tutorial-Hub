import java.io.*;
import java.util.*;

public class Optimal {
    static String render(List<List<String>> groups) {
        for (List<String> g : groups) Collections.sort(g);
        groups.sort((x, y) -> {
            int n = Math.min(x.size(), y.size());
            for (int i = 0; i < n; i++) {
                int c = x.get(i).compareTo(y.get(i));
                if (c != 0) return c;
            }
            return Integer.compare(x.size(), y.size());
        });
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < groups.size(); i++) {
            if (i > 0) sb.append('|');
            List<String> g = groups.get(i);
            for (int j = 0; j < g.size(); j++) {
                if (j > 0) sb.append(',');
                sb.append(g.get(j));
            }
        }
        return sb.toString();
    }

    static String solve(String[] strs) {
        Map<String, List<String>> buckets = new HashMap<>();
        for (String word : strs) {
            char[] letters = word.toCharArray();
            Arrays.sort(letters);
            buckets.computeIfAbsent(new String(letters), k -> new ArrayList<>()).add(word);
        }
        return render(new ArrayList<>(buckets.values()));
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String field = line.split(";", -1)[0];
            String[] strs = field.isEmpty() ? new String[0] : field.split("\\|", -1);
            out.append(solve(strs)).append('\n');
        }
        System.out.print(out);
    }
}

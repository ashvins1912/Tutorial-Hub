import java.io.*;
import java.util.*;

public class Optimal {
    static int solve(String begin, String end, String[] words) {
        List<String> list = Arrays.asList(words);
        if (!list.contains(end)) return 0;
        HashSet<String> set = new HashSet<>(list);
        set.add(begin);
        HashMap<String, List<String>> buckets = new HashMap<>();
        for (String w : set)
            for (int i = 0; i < w.length(); i++)
                buckets.computeIfAbsent(w.substring(0, i) + "*" + w.substring(i + 1), k -> new ArrayList<>()).add(w);
        HashMap<String, Integer> dist = new HashMap<>();
        dist.put(begin, 1);
        ArrayDeque<String> q = new ArrayDeque<>();
        q.add(begin);
        while (!q.isEmpty()) {
            String w = q.poll();
            for (int i = 0; i < w.length(); i++) {
                for (String x : buckets.getOrDefault(w.substring(0, i) + "*" + w.substring(i + 1), new ArrayList<>())) {
                    if (!dist.containsKey(x)) {
                        dist.put(x, dist.get(w) + 1);
                        q.add(x);
                    }
                }
            }
        }
        return dist.getOrDefault(end, 0);
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(f[0], f[1], f[2].split("\\|")))).append('\n');
        }
        System.out.print(out);
    }
}

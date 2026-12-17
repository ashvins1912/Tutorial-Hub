import java.io.*;

public class Optimal {
    static int solve(int[] nums) {
        if (nums.length == 0) return 0;
        int total = nums[0], maxK = nums[0], curMax = nums[0], minK = nums[0], curMin = nums[0];
        for (int i = 1; i < nums.length; i++) {
            int x = nums[i];
            total += x;
            curMax = Math.max(x, curMax + x);
            maxK = Math.max(maxK, curMax);
            curMin = Math.min(x, curMin + x);
            minK = Math.min(minK, curMin);
        }
        if (maxK < 0) return maxK;
        return Math.max(maxK, total - minK);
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
        while ((line = br.readLine()) != null) out.append(solve(ints(line.split(";", -1)[0]))).append('\n');
        System.out.print(out);
    }
}
